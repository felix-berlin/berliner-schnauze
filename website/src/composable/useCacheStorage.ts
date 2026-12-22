import {
  type CacheGroup,
  deleteCaches,
  formatBytes,
  groupBuckets,
  offlineState,
  reloadEverything,
} from "@lib/offlineData.ts";
import { createToastNotify } from "@stores/toastNotify.ts";
import { useEventListener, useIntervalFn, useOnline } from "@vueuse/core";
import { computed, ref, shallowRef, watch } from "vue";

export interface CacheEntry {
  contentType: string | null;
  date: Date | null;
  /** null: not measurable (an opaque response reports 0 bytes). */
  size: number | null;
  url: string;
}

export interface CacheBucket {
  entries: CacheEntry[];
  name: string;
}

export type FileExtType =
  | "avif"
  | "css"
  | "html"
  | "jpg"
  | "js"
  | "json"
  | "other"
  | "png"
  | "svg"
  | "woff"
  | "woff2"
  | "webp"
  | (string & {});

export interface StorageQuota {
  quotaBytes: number;
  usedBytes: number;
}

export type SwStatus = "active" | "installing" | "not-registered" | "not-supported" | "waiting";

export interface SwInfo {
  /** A worker answers requests, even while a newer one installs or waits. */
  active: boolean;
  scriptURL: string;
  status: SwStatus;
}

/** Pathname of a URL (or the raw string if unparsable), truncated to 60 chars. */
export function formatUrl(url: string): string {
  let path = url;
  try {
    path = new URL(url).pathname;
  } catch {
    // keep the raw string
  }
  return path.length > 60 ? `${path.slice(0, 57)}…` : path;
}

export const CONTENT_TYPE_TO_EXT: Readonly<Record<string, FileExtType>> = {
  "application/javascript": "js",
  "application/json": "json",
  "font/woff": "woff",
  "font/woff2": "woff2",
  "image/avif": "avif",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/svg+xml": "svg",
  "image/webp": "webp",
  "text/css": "css",
  "text/html": "html",
  "text/javascript": "js",
};

export function getEntryType(url: string, contentType: string | null): FileExtType {
  if (contentType) {
    const type = contentType.split(";")[0]?.trim() ?? "";
    const extension = Object.hasOwn(CONTENT_TYPE_TO_EXT, type)
      ? CONTENT_TYPE_TO_EXT[type]
      : undefined;
    if (extension) return extension;
  }
  try {
    const pathname = new URL(url).pathname;
    const lastSegment = pathname.split("/").pop() ?? "";
    const dotIndex = lastSegment.lastIndexOf(".");
    if (dotIndex < 1) return "other";
    const ext = lastSegment.slice(dotIndex + 1).toLowerCase();
    return ext.length > 0 && ext.length <= 6 ? ext : "other";
  } catch {
    return "other";
  }
}

const readEntry = async (cache: Cache, request: Request): Promise<CacheEntry> => {
  const { url } = request;
  const response = await cache.match(request).catch(() => undefined);
  if (!response) return { contentType: null, date: null, size: null, url };
  const size =
    response.type === "opaque"
      ? null
      : await response.blob().then(
          (blob) => blob.size,
          () => null, // one broken entry must not hide the page that can repair it
        );
  const date = new Date(response.headers.get("Date") ?? "");
  return {
    contentType: response.headers.get("Content-Type"),
    date: Number.isNaN(date.getTime()) ? null : date,
    size,
    url,
  };
};

/** Every cache of this origin with its entries, measured now. */
export const readBuckets = async (): Promise<CacheBucket[]> =>
  Promise.all(
    (await caches.keys()).map(async (name) => {
      const cache = await caches.open(name);
      const requests = await cache.keys();
      return { entries: await Promise.all(requests.map((r) => readEntry(cache, r))), name };
    }),
  );

const readQuota = async (): Promise<StorageQuota | null> => {
  try {
    const { quota, usage } = (await navigator.storage?.estimate?.()) ?? {};
    return quota && usage !== undefined ? { quotaBytes: quota, usedBytes: usage } : null;
  } catch {
    return null; // blocked in some private modes: the line is left out
  }
};

const readWorker = async (): Promise<SwInfo> => {
  const none = { active: false, scriptURL: "" };
  if (!("serviceWorker" in navigator)) return { ...none, status: "not-supported" };
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const worker = reg?.active ?? reg?.waiting ?? reg?.installing;
    if (!reg || !worker) return { ...none, status: "not-registered" };
    return {
      active: Boolean(reg.active),
      scriptURL: worker.scriptURL,
      status: reg.installing ? "installing" : reg.waiting ? "waiting" : "active",
    };
  } catch {
    return { ...none, status: "not-registered" };
  }
};

const RECHECK_MS = 10_000;

const notifyFailed = (): void => {
  createToastNotify({
    status: "error",
    text: "Versuch es noch einmal.",
    title: "Hat nich jeklappt",
  });
};

export function useCacheStorage() {
  const buckets = shallowRef<CacheBucket[]>([]);
  /** Until the first read is through; later reads swap the numbers without a placeholder. */
  const isLoading = ref(true);
  const isReloading = ref(false);
  const hasError = ref(false);
  const storageQuota = shallowRef<StorageQuota | null>(null);
  const swInfo = shallowRef<SwInfo | null>(null);

  const isCacheAvailable = typeof window !== "undefined" && "caches" in window;
  const groups = computed(() => groupBuckets(buckets.value));
  const offline = computed(() => offlineState(buckets.value, swInfo.value?.active ?? false));

  async function loadCaches(): Promise<void> {
    if (!isCacheAvailable) return;
    try {
      [buckets.value, storageQuota.value, swInfo.value] = await Promise.all([
        readBuckets(),
        readQuota(),
        readWorker(),
      ]);
      hasError.value = false;
    } catch (err) {
      console.error("[useCacheStorage] reading the caches failed:", (err as Error)?.name); // no message: it could hold an address
      hasError.value = true;
    } finally {
      isLoading.value = false;
    }
  }

  useEventListener(document, "visibilitychange", () => {
    if (document.visibilityState === "visible") void loadCaches();
  });
  useEventListener(window, "pageshow", (event: PageTransitionEvent) => {
    if (event.persisted) void loadCaches();
  });

  const isOnline = useOnline();
  const onlineStatus = ref<"offline" | "online">(isOnline.value ? "online" : "offline");

  /** `navigator.onLine` only knows the network card: ask the server. */
  async function checkConnection(): Promise<void> {
    if (!isOnline.value) {
      onlineStatus.value = "offline";
      return;
    }
    // HEAD bypasses Workbox precache (GET-only); /ping is a static file so SW never caches it
    const reached = await fetch("/ping", {
      method: "HEAD",
      signal: AbortSignal.timeout(3000),
    }).then(
      (response) => response.ok,
      () => false,
    );
    onlineStatus.value = reached && isOnline.value ? "online" : "offline";
  }

  watch(isOnline, checkConnection, { immediate: true });
  // One lost ping must not lock the page until the network changes.
  useIntervalFn(() => {
    if (isOnline.value && onlineStatus.value === "offline") void checkConnection();
  }, RECHECK_MS);

  /** Deletes the rows' caches and says how much that freed. False when it failed. */
  async function clearGroups(cleared: readonly CacheGroup[], title: string): Promise<boolean> {
    const freed = cleared.reduce((sum, g) => sum + (g.sizeBytes ?? 0), 0);
    try {
      await deleteCaches(cleared.flatMap((g) => g.names));
    } catch {
      notifyFailed();
      await loadCaches();
      return false;
    }
    await loadCaches();
    createToastNotify({
      id: "cache-cleared",
      status: "success",
      title: `${title} jelöscht${freed ? `, ${formatBytes(freed)} frei` : ""}`,
    });
    return true;
  }

  const clearGroup = (group: CacheGroup) => clearGroups([group], group.title);
  const clearRest = () =>
    clearGroups(
      groups.value.filter((g) => g.key !== "app"),
      "Alles andere",
    );

  async function reloadAll(): Promise<void> {
    if (isReloading.value) return;
    isReloading.value = true;
    try {
      // Stays locked on success: the page is about to reload.
      await reloadEverything();
    } catch {
      isReloading.value = false;
      notifyFailed();
      await loadCaches();
    }
  }

  return {
    clearGroup,
    clearRest,
    groups,
    hasError,
    isCacheAvailable,
    isLoading,
    isReloading,
    loadCaches,
    offline,
    onlineStatus,
    reloadAll,
    storageQuota,
    swInfo,
  };
}
