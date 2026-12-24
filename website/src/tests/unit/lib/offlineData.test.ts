// @vitest-environment jsdom
import type { CacheBucket, CacheEntry } from "@composables/useCacheStorage.ts";

import {
  deleteCaches,
  formatBytes,
  groupBuckets,
  offlineState,
  refreshAppFiles,
  reloadEverything,
  totalLabel,
} from "@lib/offlineData.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const applyWaitingUpdate = vi.hoisted(() => vi.fn());
vi.mock("@services/pwa.ts", () => ({ applyWaitingUpdate }));

const ORIGIN = "https://example.org";
const PRECACHE = `workbox-precache-v2-${ORIGIN}/`;
const entry = (over: Partial<CacheEntry> = {}): CacheEntry => ({
  contentType: null,
  date: null,
  size: 100,
  url: `${ORIGIN}/x`,
  ...over,
});
const bucket = (name: string, ...entries: CacheEntry[]): CacheBucket => ({ entries, name });

describe("formatBytes", () => {
  it.each([
    [0, "0 B"],
    [500, "500 B"],
    [2048, "2,0 KB"],
    [3_250_000, "3,1 MB"],
    [2 * 1024 ** 3, "2,0 GB"],
  ])("%d is %s", (bytes, text) => expect(formatBytes(bytes)).toBe(text));
});

describe("groupBuckets", () => {
  it("maps every cache, app files first, then by size, unmeasurable ones last", () => {
    const groups = groupBuckets([
      bucket("imagor-images", entry({ size: null }), entry({ size: null })),
      bucket("api-word-of-the-day", entry({ size: 5 })),
      bucket("api-search-index", entry({ size: 300 })),
      bucket("api-search-meta", entry({ size: 20 })),
      bucket("kalle-moods", entry({ size: 10 })),
      bucket("pages", entry({ size: 900 })),
      bucket("old-leftover", entry({ size: 1 })),
      bucket(PRECACHE, entry({ size: 50 })),
    ]);
    expect(groups.map((g) => [g.title, g.sizeBytes])).toEqual([
      ["App-Dateien", 50],
      ["Besuchte Seiten", 900],
      ["Suche", 320],
      ["Kalle", 10],
      ["Wort des Tages", 5],
      ["Sonstiges", 1],
      ["Bilder", null],
    ]);
    expect(totalLabel(groups)).toBe("1,3 KB, ohne Bilder");
  });

  it("leaves empty caches out and has no total for nothing measurable", () => {
    expect(groupBuckets([bucket("pages")])).toEqual([]);
    expect(totalLabel(groupBuckets([bucket("imagor-images", entry({ size: null }))]))).toBe("");
  });

  it("measures images once the host allows it", () => {
    expect(totalLabel(groupBuckets([bucket("imagor-images", entry({ size: 2048 }))]))).toBe(
      "2,0 KB",
    );
  });
});

describe("offlineState", () => {
  const now = new Date("2026-12-22T12:00:00Z");
  const hoursAgo = (h: number) => entry({ date: new Date(now.getTime() - h * 3_600_000) });
  const state = (...buckets: CacheBucket[]) => offlineState(buckets, true, now);

  it("counts only pages of the last 24 hours, and those without a date", () => {
    expect(state(bucket("pages", hoursAgo(1), hoursAgo(25), entry())).pages).toBe(2);
  });

  it("keeps the word list for 7 days, but only with the app files", () => {
    const app = bucket(PRECACHE, entry());
    expect(state(app, bucket("api-search-index", hoursAgo(24 * 6))).search).toBe(true);
    expect(state(app, bucket("api-search-index", hoursAgo(24 * 8))).search).toBe(false);
    expect(state(bucket("api-search-index", hoursAgo(1))).search).toBe(false);
  });

  it("shows the word of the day only when it is valid and from today in Berlin", () => {
    expect(state(bucket("api-word-of-the-day", hoursAgo(1))).word).toBe(true);
    expect(state(bucket("api-word-of-the-day", hoursAgo(4))).word).toBe(false);
    // 00:30 in Berlin: one hour old is still valid, but it is yesterday's word.
    const night = new Date("2026-12-22T23:30:00Z");
    const old = entry({ date: new Date("2026-12-22T22:30:00Z") });
    expect(offlineState([bucket("api-word-of-the-day", old)], true, night).word).toBe(false);
  });

  it("tells an outdated word of the day apart from a missing one", () => {
    expect(state(bucket("api-word-of-the-day", hoursAgo(4))).wordOutdated).toBe(true);
    expect(state(bucket("api-word-of-the-day", hoursAgo(1))).wordOutdated).toBe(false);
    expect(state().wordOutdated).toBe(false);
    expect(state(bucket("api-word-of-the-day")).wordOutdated).toBe(false);
    // 00:30 in Berlin: still within 3 hours, but from yesterday.
    const night = new Date("2026-12-22T23:30:00Z");
    const old = entry({ date: new Date("2026-12-22T22:30:00Z") });
    expect(offlineState([bucket("api-word-of-the-day", old)], true, night).wordOutdated).toBe(true);
  });

  it("tells expired pages and an expired word list apart from missing ones", () => {
    const app = bucket(PRECACHE, entry());
    const expired = state(
      app,
      bucket("pages", hoursAgo(25)),
      bucket("api-search-index", hoursAgo(24 * 8)),
    );
    expect(expired).toMatchObject({ pagesOutdated: true, searchOutdated: true });
    const fresh = state(
      app,
      bucket("pages", hoursAgo(1), hoursAgo(25)),
      bucket("api-search-index", hoursAgo(1)),
    );
    expect(fresh).toMatchObject({ pagesOutdated: false, searchOutdated: false });
    expect(state()).toMatchObject({ pagesOutdated: false, searchOutdated: false });
  });

  it("promises nothing without an active service worker", () => {
    const all = [
      bucket(PRECACHE, entry()),
      bucket("pages", entry()),
      bucket("api-word-of-the-day", hoursAgo(4)),
    ];
    expect(offlineState(all, false, now)).toEqual({
      pages: 0,
      pagesOutdated: false,
      search: false,
      searchOutdated: false,
      word: false,
      wordOutdated: false,
    });
  });
});

describe("Alles neu laden", () => {
  const FILES = ["/a.js", "/b.css", "/c.svg"];
  let puts: [string, string][];
  let deleted: string[];
  let registration: {
    installing: unknown;
    unregister: () => void;
    update: () => void;
    waiting: unknown;
  };
  const serve = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>();
  const reload = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    puts = [];
    deleted = [];
    registration = { installing: null, unregister: vi.fn(), update: vi.fn(), waiting: null };
    serve.mockImplementation(async (path) => new Response(`neu ${path}`));
    vi.stubGlobal("caches", {
      delete: async (name: string) => Boolean(deleted.push(name)),
      keys: async () => [PRECACHE, "pages", "imagor-images"],
      open: async () => ({
        keys: async () => FILES.map((f) => new Request(ORIGIN + f + "?__WB_REVISION__=1")),
        put: async (key: Request, response: Response) => {
          puts.push([key.url, await response.text()]);
        },
      }),
    });
    vi.stubGlobal("fetch", (input: string | URL, init?: RequestInit) =>
      serve(String(input).startsWith("/") ? String(input) : new URL(input).pathname, init),
    );
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: { getRegistration: async () => registration },
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, "serviceWorker");
  });

  const nothingTouched = () => {
    expect(puts).toEqual([]);
    expect(deleted).toEqual([]);
    expect(reload).not.toHaveBeenCalled();
    expect(applyWaitingUpdate).not.toHaveBeenCalled();
  };

  it("replaces the app files under their own keys, clears the rest and reloads", async () => {
    await reloadEverything(reload);
    expect(puts).toEqual(FILES.map((f) => [`${ORIGIN}${f}?__WB_REVISION__=1`, `neu ${f}`]));
    expect(deleted).toEqual(["pages", "imagor-images"]);
    expect(reload).toHaveBeenCalledOnce();
    expect(registration.unregister).not.toHaveBeenCalled();
    expect(serve).toHaveBeenCalledWith("/a.js", expect.objectContaining({ cache: "reload" }));
  });

  it("touches nothing when /ping fails", async () => {
    serve.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(reloadEverything(reload)).rejects.toThrow("Failed to fetch");
    expect(registration.update).not.toHaveBeenCalled();
    nothingTouched();
    serve.mockResolvedValue(new Response(null, { status: 502 }));
    await expect(reloadEverything(reload)).rejects.toThrow("502");
    nothingTouched();
  });

  it.each([
    [
      "the network drops",
      "Failed to fetch",
      () => Promise.reject(new TypeError("Failed to fetch")),
    ],
    ["the server fails", "503", async () => new Response(null, { status: 503 })],
    ["the server throttles", "429", async () => new Response(null, { status: 429 })],
  ])("leaves every app file in place when %s half way", async (_, message, broken) => {
    serve.mockImplementation((path) =>
      path === "/c.svg" ? broken() : Promise.resolve(new Response("neu")),
    );
    await expect(reloadEverything(reload)).rejects.toThrow(message);
    nothingTouched();
  });

  it("keeps the old copy of a file the server no longer has", async () => {
    serve.mockImplementation(async (path) =>
      path === "/b.css" ? new Response(null, { status: 404 }) : new Response("neu"),
    );
    await refreshAppFiles();
    expect(puts.map(([url]) => new URL(url).pathname)).toEqual(["/a.js", "/c.svg"]);
  });

  it("hands over to a new version once it is installed", async () => {
    const worker = Object.assign(new EventTarget(), { state: "installing" });
    registration.installing = worker;
    registration.update = () =>
      setTimeout(() => {
        worker.state = "installed";
        registration.waiting = worker;
        worker.dispatchEvent(new Event("statechange"));
      });
    await reloadEverything(reload);
    expect(applyWaitingUpdate).toHaveBeenCalledOnce();
    expect(puts).toEqual([]);
    expect(deleted).toEqual([]);
  });

  it("gives up on an update that never ends, with nothing touched", async () => {
    vi.useFakeTimers();
    registration.installing = Object.assign(new EventTarget(), { state: "installing" });
    const outcome = reloadEverything(reload).catch((error: Error) => error.message);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(await outcome).toBe("update timed out");
    nothingTouched();
    vi.useRealTimers();
  });

  it("never deletes the app files, even when asked", async () => {
    await deleteCaches([PRECACHE, "pages"]);
    expect(deleted).toEqual(["pages"]);
  });
});
