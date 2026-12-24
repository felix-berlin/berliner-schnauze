import type { CacheBucket, CacheEntry } from "@composables/useCacheStorage.ts";

import { CACHE_MAX_AGE } from "@lib/cacheLimits.ts";
import { berlinDayKey } from "@utils/berlinTime.ts";

const isAppCache = (name: string): boolean => name.startsWith("workbox-precache");

type GroupDef = {
  key: string;
  match: (name: string) => boolean;
  text: string;
  title: string;
  /** Singular and plural of what is counted. */
  unit: readonly [string, string];
};

/** One row of „Was gespeichert ist“ (SPEC G2). */
export type CacheGroup = Omit<GroupDef, "match"> & {
  entries: CacheEntry[];
  names: string[];
  /** null: the browser hides the size (opaque images from another host). */
  sizeBytes: number | null;
};

const FILES = ["Datei", "Dateien"] as const;
const named =
  (...names: string[]) =>
  (name: string) =>
    names.includes(name);

const GROUPS: readonly GroupDef[] = [
  {
    key: "app",
    match: isAppCache,
    text: "Schriften, Gestaltung und alles, was die Seite zum Laufen braucht",
    title: "App-Dateien",
    unit: FILES,
  },
  {
    key: "images",
    match: named("imagor-images"),
    text: "Illustrationen und Fotos, die du schon gesehen hast",
    title: "Bilder",
    unit: ["Bild", "Bilder"],
  },
  {
    key: "search",
    match: named("api-search-index", "api-search-meta"),
    text: "Die Wortliste für die Schnellsuche",
    title: "Suche",
    unit: FILES,
  },
  {
    key: "pages",
    match: named("pages"),
    text: "Höchstens 50, jede bleibt bis zu einem Tag",
    title: "Besuchte Seiten",
    unit: ["Seite", "Seiten"],
  },
  {
    key: "kalle",
    match: named("kalle-moods"),
    text: "Die Posen vom Bären",
    title: "Kalle",
    unit: FILES,
  },
  {
    key: "word",
    match: named("api-word-of-the-day"),
    text: "Der letzte Stand",
    title: "Wort des Tages",
    unit: FILES,
  },
  {
    key: "other",
    match: () => true,
    text: "Reste, die keinem Bereich zugeordnet sind",
    title: "Sonstiges",
    unit: FILES,
  },
];

/** Sorts the caches into rows: app files first, then by size (unknown sizes last), empty ones left out. */
export const groupBuckets = (buckets: readonly CacheBucket[]): CacheGroup[] => {
  const groups = GROUPS.map(({ key, text, title, unit }): CacheGroup => {
    const own = buckets.filter((b) => GROUPS.find((g) => g.match(b.name))?.key === key);
    const entries = own.flatMap((b) => b.entries);
    const isMeasurable = entries.every((e) => e.size !== null);
    return {
      entries,
      key,
      names: own.map((b) => b.name),
      sizeBytes: isMeasurable ? entries.reduce((sum, e) => sum + (e.size ?? 0), 0) : null,
      text,
      title,
      unit,
    };
  }).filter((g) => g.entries.length > 0);
  return groups.toSorted(
    (a, b) =>
      Number(b.key === "app") - Number(a.key === "app") ||
      (b.sizeBytes ?? -1) - (a.sizeBytes ?? -1),
  );
};

export const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  const [value, unit] =
    bytes < 1024 ** 2
      ? [bytes / 1024, "KB"]
      : bytes < 1024 ** 3
        ? [bytes / 1024 ** 2, "MB"]
        : [bytes / 1024 ** 3, "GB"];
  return `${value.toFixed(1).replace(".", ",")} ${unit}`;
};

/** „9,2 MB, ohne Bilder“; empty when nothing could be measured. */
export const totalLabel = (groups: readonly CacheGroup[]): string => {
  const total = groups.reduce((sum, g) => sum + (g.sizeBytes ?? 0), 0);
  if (!total) return "";
  const hidden = groups.filter((g) => g.sizeBytes === null).map((g) => g.title);
  return formatBytes(total) + (hidden.length ? `, ohne ${hidden.join(" und ")}` : "");
};

/** ready: handed out offline; outdated: stored, but no longer counts; missing: not there (or not usable). */
export type CacheStatus = "missing" | "outdated" | "ready";

export type OfflineState = {
  pages: number;
  /** Pages are stored, but all too old to be handed out. */
  pagesOutdated: boolean;
  search: CacheStatus;
  word: CacheStatus;
};

/** What works without a connection right now (SPEC G1): stored and still handed out by the service worker. */
export const offlineState = (
  buckets: readonly CacheBucket[],
  workerActive: boolean,
  now = new Date(),
): OfflineState => {
  // Without a worker nothing stored is handed out.
  const usable = workerActive ? buckets : [];
  const stored = (name: keyof typeof CACHE_MAX_AGE) =>
    usable.filter((b) => b.name === name).flatMap((b) => b.entries);
  // Same rule as workbox-expiration: the Date header decides, an entry without one is never too old. The word of the
  // day must also be dated today in Berlin.
  const valid = (name: keyof typeof CACHE_MAX_AGE) =>
    stored(name).filter(
      (e) =>
        (!e.date || e.date.getTime() >= now.getTime() - CACHE_MAX_AGE[name] * 1000) &&
        (name !== "api-word-of-the-day" ||
          (e.date !== null && berlinDayKey(e.date) === berlinDayKey(now))),
    );
  const status = (name: keyof typeof CACHE_MAX_AGE): CacheStatus => {
    if (valid(name).length) return "ready";
    return stored(name).length ? "outdated" : "missing";
  };
  const hasApp = usable.some((b) => isAppCache(b.name) && b.entries.length > 0);
  const pages = valid("pages").length;
  const search = status("api-search-index");
  return {
    pages,
    pagesOutdated: !pages && stored("pages").length > 0,
    // The word list is no use without the app files.
    search: search === "ready" && !hasApp ? "missing" : search,
    word: status("api-word-of-the-day"),
  };
};

/** Deletes caches by name. The app files stay whatever is asked: without them nothing works offline. */
export const deleteCaches = async (names: readonly string[]): Promise<void> => {
  await Promise.all(names.filter((n) => !isAppCache(n)).map((n) => caches.delete(n)));
};

/** The new file for a precache key; null when the server no longer has it (the old copy then stays). */
const fetchFresh = async (key: Request): Promise<Response | null> => {
  const url = new URL(key.url);
  // The page's own fetch runs through the service worker, which answers a precached URL from the cache. An unknown
  // query parameter misses that route, so the request really reaches the server.
  url.searchParams.set("neu", String(Date.now()));
  const response = await fetch(url, { cache: "reload", signal: AbortSignal.timeout(60_000) });
  if (response.status === 429 || response.status >= 500)
    throw new Error(`app file refresh: ${response.status}`);
  if (!response.ok || response.redirected) return null;
  // Rebuilt, so the stored copy does not carry the marked URL; the body is already decoded.
  const headers = new Headers(response.headers);
  headers.delete("Content-Encoding");
  headers.delete("Content-Length");
  return new Response(await response.arrayBuffer(), { headers, status: response.status });
};

/** Replaces the app files under their own keys. Everything is loaded first: a dropped connection changes nothing. */
export const refreshAppFiles = async (): Promise<void> => {
  const names = (await caches.keys()).filter(isAppCache);
  const files = await Promise.all(
    names.map(async (name) => {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      return Promise.all(keys.map(async (key) => ({ cache, fresh: await fetchFresh(key), key })));
    }),
  );
  await Promise.all(
    files.flat().map(async ({ cache, fresh, key }) => {
      if (fresh) await cache.put(key, fresh);
    }),
  );
};

const installFinished = (worker: ServiceWorker): Promise<void> =>
  new Promise((resolve) => {
    const check = () => {
      if (worker.state !== "installing") resolve();
    };
    worker.addEventListener("statechange", check);
    check();
  });

const UPDATE_TIMEOUT_MS = 60_000;

/** Rejects when the browser never finishes an update: the page would stay locked. */
const inTime = <T>(work: Promise<T>): Promise<T> =>
  Promise.race([
    work,
    new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("update timed out")), UPDATE_TIMEOUT_MS);
    }),
  ]);

/**
 * „Alles neu laden“ (SPEC G3). Throws before anything is deleted when the connection fails. The service worker is
 * never unregistered (that would end the push subscription) and the app files are never deleted first.
 */
export const reloadEverything = async (reload = () => window.location.reload()): Promise<void> => {
  // HEAD on a static file: the service worker never answers it.
  const ping = await fetch("/ping", {
    cache: "no-store",
    method: "HEAD",
    signal: AbortSignal.timeout(5000),
  });
  if (!ping.ok) throw new Error(`ping: ${ping.status}`);

  const registration = await navigator.serviceWorker?.getRegistration();
  if (registration) {
    await inTime(registration.update());
    if (registration.installing) await inTime(installFinished(registration.installing));
    if (registration.waiting) {
      const { applyWaitingUpdate } = await import("@services/pwa.ts");
      applyWaitingUpdate();
      return;
    }
  }
  await refreshAppFiles();
  await deleteCaches(await caches.keys());
  reload();
};
