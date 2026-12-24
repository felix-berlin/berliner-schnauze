import type { CacheBucket, StorageQuota, SwInfo } from "@composables/useCacheStorage";

import PwaCacheOverview from "@components/PwaCacheOverview.vue";
import { groupBuckets, type OfflineState } from "@lib/offlineData.ts";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { computed, ref } from "vue";

const api = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));
vi.mock("@composables/useCacheStorage", async (original) => ({
  ...(await original<typeof import("@composables/useCacheStorage")>()),
  useCacheStorage: () => api.current,
}));

const buckets = ref<CacheBucket[]>([]);
const offline = ref<OfflineState>({
  pages: 0,
  pagesOutdated: false,
  search: false,
  searchOutdated: false,
  word: false,
  wordOutdated: false,
});
const isLoading = ref(false);
const isReloading = ref(false);
const hasError = ref(false);
const isOnline = ref(true);
const storageQuota = ref<StorageQuota | null>(null);
const swInfo = ref<SwInfo | null>(null);
const clearGroup = vi.fn();
const clearRest = vi.fn();
const reloadAll = vi.fn();
let wrapper: VueWrapper;

const bucket = (name: string, ...sizes: (number | null)[]): CacheBucket => ({
  entries: sizes.map((size, i) => ({
    contentType: "text/html",
    date: new Date(),
    size,
    url: `https://example.org/${name}/${i}`,
  })),
  name,
});
const FULL = [
  bucket("workbox-precache-v2", 4096, 4096),
  bucket("pages", 2048),
  bucket("kalle-moods", 1024),
  bucket("imagor-images", null, null),
];
const render = async (isCacheAvailable = true) => {
  api.current = {
    clearGroup,
    clearRest,
    groups: computed(() => groupBuckets(buckets.value)),
    hasError,
    isCacheAvailable,
    isLoading,
    isOnline,
    isReloading,
    loadCaches: vi.fn(),
    offline,
    reloadAll,
    storageQuota,
    swInfo,
  };
  wrapper = mount(PwaCacheOverview, { attachTo: document.body });
  await flushPromises();
};
const button = (name: string) =>
  wrapper.findAll("button").find((b) => (b.attributes("aria-label") ?? b.text()) === name);
const squash = (text: string) => text.replace(/\s+/g, " ");

beforeEach(() => {
  vi.clearAllMocks();
  buckets.value = FULL;
  offline.value = {
    pages: 0,
    pagesOutdated: false,
    search: false,
    searchOutdated: false,
    word: false,
    wordOutdated: false,
  };
  isLoading.value = isReloading.value = hasError.value = false;
  isOnline.value = true;
  storageQuota.value = null;
  swInfo.value = null;
  clearGroup.mockImplementation(async ({ names }: { names: string[] }) => {
    buckets.value = buckets.value.filter((b) => !names.includes(b.name));
    return true;
  });
});
afterEach(() => wrapper.unmount());

describe("PwaCacheOverview.vue", () => {
  it("says what works offline, for screen readers too", async () => {
    offline.value = {
      pages: 1,
      pagesOutdated: false,
      search: true,
      searchOutdated: false,
      word: false,
      wordOutdated: false,
    };
    await render();
    const points = wrapper.findAll(".points li").map((li) => squash(li.text()));
    expect(points[0]).toMatch(/^Geht: ?Schnell nach Wörtern suchen ?Die ganze Wortliste ist da\.$/);
    expect(points[1]).toMatch(/^Geht: ?1 Seite lesen/);
    expect(points[2]).toMatch(/^Geht nicht: ?Wort des Tages ?Noch nicht geladen\.$/);
  });

  it("says when the stored word of the day is today's", async () => {
    offline.value = {
      pages: 0,
      pagesOutdated: false,
      search: false,
      searchOutdated: false,
      word: true,
      wordOutdated: false,
    };
    await render();
    const point = squash(wrapper.findAll(".points li")[2]!.text());
    expect(point).toMatch(/^Geht: ?Wort des Tages ?Stand von heute$/);
  });

  it("does not call a stored but outdated word of the day missing", async () => {
    offline.value = {
      pages: 0,
      pagesOutdated: false,
      search: false,
      searchOutdated: false,
      word: false,
      wordOutdated: true,
    };
    await render();
    const point = squash(wrapper.findAll(".points li")[2]!.text());
    expect(point).toMatch(
      /^Geht nicht: ?Wort des Tages ?Der gespeicherte Stand ist nicht mehr aktuell\.$/,
    );
  });

  it("does not call stored but expired pages and word list missing", async () => {
    offline.value = {
      pages: 0,
      pagesOutdated: true,
      search: false,
      searchOutdated: true,
      word: false,
      wordOutdated: false,
    };
    await render();
    const points = wrapper.findAll(".points li").map((li) => squash(li.text()));
    expect(points[0]).toContain("Die gespeicherte Wortliste ist nicht mehr aktuell.");
    expect(points[1]).toContain("Die gespeicherten Seiten sind zu alt.");
  });

  it("lists the rows with sizes, counts and one bar per measurable size", async () => {
    await render();
    const rows = wrapper.findAll(".buckets > li").map((li) => squash(li.text()));
    expect(rows[0]).toContain("App-Dateien");
    expect(rows[0]).toMatch(/8,0 KB ?2 Dateien/);
    expect(rows[0]).toContain("Bleibt");
    expect(rows[1]).toMatch(/2,0 KB ?1 Seite/);
    expect(rows[3]).toContain("2 Bilder");
    expect(wrapper.text()).not.toContain("0 B");
    expect(wrapper.findAll(".bar")).toHaveLength(3);
    expect(wrapper.get(".total").text()).toContain("11,0 KB, ohne Bilder");
  });

  it("has no way to delete the app files", async () => {
    await render();
    expect(button("App-Dateien löschen")).toBeUndefined();
    expect(wrapper.findAll("[data-clear]")).toHaveLength(3);
  });

  it("deletes a row and moves the focus to the next one, last to the heading", async () => {
    await render();
    for (const [title, next] of [
      ["Besuchte Seiten", "Kalle löschen"],
      ["Kalle", "Bilder löschen"],
      ["Bilder", null],
    ] as const) {
      const target = button(`${title} löschen`)!;
      // oxlint-disable-next-line no-await-in-loop -- one row after the other
      await target.trigger("click");
      // oxlint-disable-next-line no-await-in-loop
      await flushPromises();
      expect(document.activeElement?.getAttribute("aria-label")).toBe(next);
    }
    expect(document.activeElement?.id).toBe("cache-stored");
    expect(button("Alles außer App-Dateien löschen")).toBeUndefined();
  });

  it("wires both actions", async () => {
    clearRest.mockResolvedValue(true);
    await render();
    await button("Alles neu laden")!.trigger("click");
    expect(reloadAll).toHaveBeenCalledOnce();
    await button("Alles außer App-Dateien löschen")!.trigger("click");
    await flushPromises();
    expect(clearRest).toHaveBeenCalledOnce();
    expect(document.activeElement?.id).toBe("cache-stored");
  });

  it("locks every action without a connection and frees them again", async () => {
    isOnline.value = false;
    await render();
    const locked = () => wrapper.findAll("button").map((b) => b.element.disabled);
    expect(locked()).toEqual([true, true, true, true, true]);
    expect(wrapper.text()).toContain("Du bist gerade offline");
    expect(wrapper.text()).toContain("Löschen und neu laden geht erst wieder mit Verbindung.");
    expect(wrapper.findAll("summary").length).toBeGreaterThan(0);
    isOnline.value = true;
    await flushPromises();
    expect(locked()).toEqual([false, false, false, false, false]);
  });

  it("is busy while reloading", async () => {
    isReloading.value = true;
    await render();
    const busy = button("Lädt neu …")!;
    expect(busy.attributes("aria-busy")).toBe("true");
    expect(busy.element.disabled).toBe(true);
  });

  it("shows placeholders, the empty state and the errors", async () => {
    isLoading.value = true;
    buckets.value = [];
    await render();
    expect(wrapper.find(".placeholder").exists()).toBe(true);
    isLoading.value = false;
    await flushPromises();
    expect(wrapper.text()).toContain("Noch nichts gespeichert");
    expect(wrapper.get('a[href="/wort"]').text()).toBe("Zum Wörterbuch");
    hasError.value = true;
    await flushPromises();
    expect(wrapper.text()).toBe("Das konnte gerade nicht gelesen werden. Lade die Seite neu.");
    wrapper.unmount();
    await render(false);
    expect(wrapper.text()).toBe(
      "Dieser Browser kann nichts für unterwegs speichern. Nachschlagen klappt trotzdem.",
    );
  });

  it("reads again once a first worker is ready", async () => {
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: { ready: Promise.resolve() },
    });
    await render();
    expect(api.current.loadCaches).toHaveBeenCalledTimes(2);
    Reflect.deleteProperty(navigator, "serviceWorker");
  });

  it("lists the technical details it could measure", async () => {
    await render();
    const details = () => squash(wrapper.get("dl").text());
    expect(details()).not.toContain("Service Worker");
    expect(details()).not.toContain("Vom Browser belegt");
    storageQuota.value = { quotaBytes: 2 * 1024 ** 3, usedBytes: 1024 ** 2 };
    swInfo.value = { active: true, scriptURL: "https://example.org/sw.js", status: "active" };
    await flushPromises();
    expect(details()).toContain("Aktiv, /sw.js");
    expect(details()).toContain("1,0 MB von rund 2 GB");
    expect(details()).toContain("HTML 11,0 KB");
  });
});
