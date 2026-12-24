import {
  formatUrl,
  getEntryType,
  readBuckets,
  useCacheStorage,
} from "@composables/useCacheStorage";
import { createToastNotify } from "@stores/toastNotify.ts";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

const reloadEverything = vi.hoisted(() => vi.fn());
vi.mock("@stores/toastNotify.ts", () => ({ createToastNotify: vi.fn() }));
vi.mock("@lib/offlineData.ts", async (original) => ({
  ...(await original<typeof import("@lib/offlineData.ts")>()),
  reloadEverything,
}));

describe("formatUrl", () => {
  it("returns the pathname of an absolute URL", () => {
    expect(formatUrl("https://example.com/sw.js?x=1")).toBe("/sw.js");
  });

  it("returns an unparsable string as-is", () => {
    expect(formatUrl("/sw.js")).toBe("/sw.js");
  });

  it("truncates to 57 chars plus an ellipsis", () => {
    const out = formatUrl("https://example.com/" + "a".repeat(80));
    expect(out).toHaveLength(58);
    expect(out.endsWith("…")).toBe(true);
  });
});

describe("getEntryType", () => {
  it("prefers Content-Type over URL extension", () => {
    expect(getEntryType("https://example.com/data.json", "application/javascript")).toBe("js");
  });

  it("strips charset suffix from Content-Type", () => {
    expect(getEntryType("https://example.com/page", "text/html; charset=utf-8")).toBe("html");
  });

  it("falls through to URL extension when contentType is null", () => {
    expect(getEntryType("https://example.com/app.js", null)).toBe("js");
  });

  it("returns other when URL has no dot", () => {
    expect(getEntryType("https://example.com/pwa", null)).toBe("other");
  });

  it("returns other for dot at position 0 (.hidden files)", () => {
    expect(getEntryType("https://example.com/.hidden", null)).toBe("other");
  });

  it("returns other for extension longer than 6 chars", () => {
    expect(getEntryType("https://example.com/file.toolong", null)).toBe("other");
  });

  it("returns other for unknown Content-Type with no URL extension", () => {
    expect(getEntryType("https://example.com/api/data", "application/x-custom-type")).toBe("other");
  });

  it("falls back to the URL for a Content-Type that matches an inherited object property", () => {
    expect(getEntryType("https://example.com/app.js", "constructor")).toBe("js");
  });

  it("returns other for malformed URL", () => {
    expect(getEntryType("not a url at all", null)).toBe("other");
  });
});

const PRECACHE = "workbox-precache-v2-https://example.org/";
const DATE = "Tue, 22 Dec 2026 10:00:00 GMT";
let stored: Record<string, Response[]>;
let online: boolean;

const response = (size: number) => new Response(new Uint8Array(size), { headers: { Date: DATE } });
const opaque = () => Object.defineProperty(new Response(null), "type", { value: "opaque" });

const setup = async () => {
  let api!: ReturnType<typeof useCacheStorage>;
  const wrapper = mount({
    setup: () => {
      api = useCacheStorage();
      return () => null;
    },
  });
  await api.loadCaches();
  await flushPromises();
  return { api, wrapper };
};

beforeEach(() => {
  vi.clearAllMocks();
  online = true;
  stored = { [PRECACHE]: [response(2048)], "imagor-images": [opaque()], pages: [response(1024)] };
  vi.stubGlobal("caches", {
    delete: vi.fn(async (name: string) => delete stored[name]),
    keys: vi.fn(async () => Object.keys(stored)),
    open: async (name: string) => ({
      keys: async () =>
        stored[name]!.map((_, i) => new Request(`https://example.org/${name}/${i}`)),
      match: async ({ url }: Request) => {
        const found = stored[name]![Number(url.split("/").pop())]!;
        // A cache hands out a fresh response each time; the doctored ones never read their body.
        return Object.getOwnPropertyNames(found).length ? found : found.clone();
      },
    }),
  });
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => (online ? new Response() : Promise.reject(new Error("offline")))),
  );
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: {
      getRegistration: async () => ({
        active: { scriptURL: "https://example.org/sw.js" },
        waiting: {},
      }),
    },
  });
  Object.defineProperty(navigator, "storage", {
    configurable: true,
    value: { estimate: async () => ({ quota: 2 * 1024 ** 3, usage: 4096 }) },
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, "serviceWorker");
  Reflect.deleteProperty(navigator, "storage");
});

describe("useCacheStorage", () => {
  it("measures entries, but not opaque ones", async () => {
    const sizes = (await readBuckets()).map((b) =>
      b.entries.map((e) => [e.size, e.date?.getTime()]),
    );
    expect(sizes).toEqual([
      [[2048, Date.parse(DATE)]],
      [[null, undefined]],
      [[1024, Date.parse(DATE)]],
    ]);
  });

  it("reads groups, quota and worker", async () => {
    const { api } = await setup();
    expect(api.isLoading.value).toBe(false);
    expect(api.groups.value.map((g) => g.title)).toEqual([
      "App-Dateien",
      "Besuchte Seiten",
      "Bilder",
    ]);
    expect(api.storageQuota.value).toEqual({ quotaBytes: 2 * 1024 ** 3, usedBytes: 4096 });
    expect(api.swInfo.value).toMatchObject({ active: true, status: "waiting" });
  });

  it("goes on without quota and worker", async () => {
    Reflect.deleteProperty(navigator, "serviceWorker");
    Object.defineProperty(navigator, "storage", {
      configurable: true,
      value: { estimate: () => Promise.reject(new Error("blocked")) },
    });
    const { api } = await setup();
    expect(api.storageQuota.value).toBeNull();
    expect(api.swInfo.value?.status).toBe("not-supported");
    expect(api.offline.value).toEqual({
      pages: 0,
      pagesOutdated: false,
      search: false,
      searchOutdated: false,
      word: false,
      wordOutdated: false,
    });
  });

  it("reports a read that failed and never logs an address", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(caches.keys).mockRejectedValue(new Error("https://example.org/wort?q=geheim"));
    const { api } = await setup();
    expect(api.hasError.value).toBe(true);
    expect(log.mock.calls.flat().map(String).join(" ")).not.toContain("geheim");
    log.mockRestore();
  });

  it("reads again when the visitor comes back to the tab", async () => {
    const { api } = await setup();
    stored.pages!.push(response(1));
    document.dispatchEvent(new Event("visibilitychange"));
    await flushPromises();
    expect(api.groups.value[1]!.entries).toHaveLength(2);
    delete stored.pages;
    window.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true }));
    await flushPromises();
    expect(api.groups.value).toHaveLength(2);
  });

  it("deletes one group and says how much that freed", async () => {
    const { api } = await setup();
    expect(await api.clearGroup(api.groups.value[1]!)).toBe(true);
    expect(createToastNotify).toHaveBeenLastCalledWith(
      expect.objectContaining({
        status: "success",
        title: "Besuchte Seiten jelöscht, 1,0 KB frei",
      }),
    );
    await api.clearGroup(api.groups.value[1]!);
    expect(createToastNotify).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "Bilder jelöscht" }),
    );
  });

  it("deletes everything but the app files", async () => {
    const { api } = await setup();
    await api.clearRest();
    expect(Object.keys(stored)).toEqual([PRECACHE]);
    expect(createToastNotify).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "Alles andere jelöscht, 1,0 KB frei" }),
    );
  });

  it("says so when deleting fails", async () => {
    const { api } = await setup();
    vi.mocked(caches.delete).mockRejectedValue(new Error("nope"));
    expect(await api.clearRest()).toBe(false);
    expect(createToastNotify).toHaveBeenLastCalledWith({
      status: "error",
      text: "Versuch es noch einmal.",
      title: "Hat nich jeklappt",
    });
  });

  it("stays locked while reloading, once, and unlocks after a failure", async () => {
    const { api } = await setup();
    let fail!: (e: Error) => void;
    reloadEverything.mockReturnValueOnce(new Promise((_, reject) => (fail = reject)));
    const run = api.reloadAll();
    void api.reloadAll();
    expect(api.isReloading.value).toBe(true);
    expect(reloadEverything).toHaveBeenCalledOnce();
    fail(new Error("offline"));
    await run;
    expect(api.isReloading.value).toBe(false);
    expect(createToastNotify).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: "error" }),
    );
  });

  it("measures the rest when one entry is broken", async () => {
    stored.pages!.push(
      Object.defineProperty(response(1), "blob", { value: () => Promise.reject(new Error("io")) }),
    );
    const { api } = await setup();
    expect(api.hasError.value).toBe(false);
    expect(api.groups.value.find((g) => g.key === "pages")).toMatchObject({ sizeBytes: null });
  });

  it("follows the connection", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    const { api, wrapper } = await setup();
    expect(api.isOnline.value).toBe(true);
    window.dispatchEvent(new Event("offline"));
    await nextTick();
    expect(api.isOnline.value).toBe(false);
    online = false; // the device says online, the server does not answer
    window.dispatchEvent(new Event("online"));
    await flushPromises();
    expect(api.isOnline.value).toBe(false);
    online = true; // answers again, no browser event: the page must unlock on its own
    vi.advanceTimersByTime(10_000);
    await flushPromises();
    expect(api.isOnline.value).toBe(true);
    wrapper.unmount();
    vi.useRealTimers();
  });
});
