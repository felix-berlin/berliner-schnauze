import AppSettings from "@components/AppSettings.vue";
import AppSettingsApp from "@components/AppSettingsApp.vue";
import AppSettingsTracking from "@components/AppSettingsTracking.vue";
import { $installPrompt, $isPwaInstalled, $showInstallButton } from "@stores/installApp.ts";
import { isTracked, setTracked } from "@utils/matomoOptOut.ts";
import { flushPromises, mount } from "@vue/test-utils";
import { cleanStores } from "nanostores";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@utils/analytics", () => ({ trackEvent: vi.fn() }));

beforeEach(() => {
  cleanStores($installPrompt); // its onMount runs again for each test
  $showInstallButton.set(false);
  $isPwaInstalled.set(false);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const cacheWith = (size: number) => ({
  keys: async () => ["pages"],
  open: async () => ({
    keys: async () => [new Request("https://example.org/")],
    match: async () => new Response(new Uint8Array(size)),
  }),
});

describe("AppSettings.vue", () => {
  it("shows the sections in order, without the notifications", () => {
    const w = mount(AppSettings);
    expect(w.findAll("h2").map((h) => h.text())).toEqual([
      "Aussehen",
      "App und offline",
      "Besuche zählen",
      "Was dieser Browser sich merkt",
    ]);
  });
});

describe("AppSettingsApp.vue", () => {
  it("offers the installation only when the browser does", async () => {
    const w = mount(AppSettingsApp);
    expect(w.findAll("li")).toHaveLength(1);
    const prompt = vi.fn();
    $installPrompt.set({ prompt } as never);
    $showInstallButton.set(true);
    await flushPromises();
    await w.get("button").trigger("click");
    expect(prompt).toHaveBeenCalledOnce();
  });

  it("says that it runs as the app", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("standalone") }));
    const w = mount(AppSettingsApp);
    expect(w.text()).toContain("Du nutzt gerade die App.");
    expect(w.find("button").exists()).toBe(false);
  });

  it("names the measured size, and nothing when it cannot be read", async () => {
    vi.stubGlobal("caches", cacheWith(2048));
    const w = mount(AppSettingsApp);
    expect(w.text()).not.toContain("Zurzeit");
    await flushPromises();
    expect(w.get('a[href="/settings/cache"]').text()).toMatch(/Zurzeit 2,0 KB\.$/);

    vi.stubGlobal("caches", { keys: () => Promise.reject(new Error("blocked")) });
    const broken = mount(AppSettingsApp);
    await flushPromises();
    expect(broken.text()).not.toContain("Zurzeit");
  });
});

describe("AppSettingsTracking.vue", () => {
  beforeEach(() => void setTracked(true));

  it("switches the same state as /datenschutz and mentions the cookie when off", async () => {
    const w = mount(AppSettingsTracking);
    const box = w.get("input");
    expect(w.text()).toContain("Ohne Cookies, auf meinem eigenen Server.");
    await box.setValue(false);
    expect(isTracked()).toBe(false);
    expect(w.text()).toContain(
      "Aus. Dein Besuch wird nicht gezählt. Das merkt sich dein Browser mit einem Cookie.",
    );
    expect(w.text()).not.toContain("Ohne Cookies");
    expect(w.text()).toContain("Mehr dazu im Datenschutz.");
  });

  it("jumps back when the browser keeps nothing", async () => {
    const w = mount(AppSettingsTracking);
    vi.spyOn(document, "cookie", "set").mockImplementation(() => {});
    await w.get("input").setValue(false);
    expect(w.get("input").element.checked).toBe(true);
    expect(w.get("#settings-track-state").text()).toContain("nicht");
  });

  it("reads again when the visitor comes back", async () => {
    const w = mount(AppSettingsTracking);
    setTracked(false);
    document.dispatchEvent(new Event("visibilitychange"));
    await flushPromises();
    expect(w.get("input").element.checked).toBe(false);
  });
});
