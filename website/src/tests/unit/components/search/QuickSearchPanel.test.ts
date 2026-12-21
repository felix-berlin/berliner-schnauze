import type { Mock } from "vitest";

import QuickSearchPanel from "@components/search/QuickSearchPanel.vue";
import { resetQuickContext } from "@lib/search/quickContext";
import { reportError } from "@utils/reportError.ts";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { entry, hit, result } from "./fixtures";

// The Prompt API global that `model()` stubs below.
declare const LanguageModel: { availability: Mock<() => Promise<string>> };

const mocks = vi.hoisted(() => ({
  fetchSearchIndex: vi.fn(),
  getWordDb: vi.fn(),
  navigate: vi.fn(),
  runSearch: vi.fn(),
  semanticCandidates: vi.fn(),
  semanticLoaded: vi.fn(),
  setMatomoSearch: vi.fn(),
  toggleVoice: vi.fn(),
  trackEvent: vi.fn(),
}));

vi.mock("@services/wordSearchDb", () => ({ FULL_TEXT: {}, getWordDb: mocks.getWordDb }));
vi.mock("@services/searchIndex.ts", () => ({ fetchSearchIndex: mocks.fetchSearchIndex }));
vi.mock("@lib/search/run", () => ({
  runSearch: mocks.runSearch,
  semanticCandidates: mocks.semanticCandidates,
}));
// Counts the first load of the KI module: it must not happen without LanguageModel.
vi.mock("@lib/search/semantic", async (original) => {
  mocks.semanticLoaded();
  return original();
});
vi.mock("astro:transitions/client", () => ({ navigate: mocks.navigate }));
vi.mock("@utils/reportError.ts", () => ({ reportError: vi.fn() }));
vi.mock("@utils/analytics", () => ({
  setMatomoSearch: mocks.setMatomoSearch,
  trackEvent: mocks.trackEvent,
}));
vi.mock("@composables/useVoicePlayer.ts", () => ({
  isVoicePlaying: () => false,
  newVoiceKey: () => "voice-1",
  toggleVoice: mocks.toggleVoice,
}));

/** Invented words (SPEC §17). */
const ENTRIES = [
  entry("Quarkwolke", { article: "die", audio: "/media/quarkwolke.mp3" }),
  entry("Zwiebelturm"),
  entry("Pfannenwender"),
  entry("Kringelkram"),
];
const HISTORY_KEY = "schnellsuche-verlauf";

function stubFetch({ fail = false } = {}) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (fail) throw new Error("offline");
      if (url.startsWith("/api/word-of-the-day"))
        return Response.json({ berlinerisch: "Zwiebelturm", slug: "zwiebelturm" });
      if (url.startsWith("/api/trending"))
        return Response.json({
          items: [
            { rank: 1, word: { slug: "pfannenwender" } },
            { rank: 2, word: { slug: "kringelkram" } },
          ],
        });
      return new Response(null, { status: 404 });
    }),
  );
}

const mounted: { unmount: () => void }[] = [];
const mountPanel = (props: { open?: boolean; wide?: boolean } = {}) => {
  const w = mount(QuickSearchPanel, {
    attachTo: document.body,
    props: { open: true, wide: true, ...props },
  });
  mounted.push(w); // unmounted in afterEach: a left-over panel would still listen to pageshow
  return w;
};
type W = ReturnType<typeof mountPanel>;
const field = (w: W) => w.get('input[role="combobox"]');
const options = (w: W) => w.findAll('[role="option"]');
const key = (w: W, k: string, init: KeyboardEventInit = {}) => {
  const e = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key: k, ...init });
  field(w).element.dispatchEvent(e);
  return e;
};
const settle = async (ms = 200) => {
  await vi.advanceTimersByTimeAsync(ms);
  await flushPromises();
};
const type = async (w: W, q: string) => {
  await field(w).setValue(q);
  await settle();
};

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  sessionStorage.clear(); // the KI answer cache
  resetQuickContext();
  stubFetch();
  mocks.getWordDb.mockResolvedValue({ db: {}, size: 1 });
  mocks.fetchSearchIndex.mockResolvedValue(ENTRIES);
  mocks.semanticCandidates.mockResolvedValue(ENTRIES);
});
afterEach(() => {
  mounted.splice(0).forEach((w) => w.unmount());
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  document.body.innerHTML = "";
});

const deferred = <T>() => Promise.withResolvers<T>();
/** A page restored from the bfcache has `persisted` set. */
const pageshow = (persisted = true) =>
  window.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));

describe("QuickSearchPanel: empty state (SPEC §21.1)", () => {
  it("shows history, Heute and Gerade beliebt; no row active until ↓", async () => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(["quark", "kram", "turm", "wender"]));
    const w = mountPanel();
    await settle();

    const groups = w.findAll('[role="group"]').map((g) => g.attributes("aria-label"));
    expect(groups).toEqual(["Zuletzt jesucht", "Heute", "Gerade beliebt"]);
    expect(options(w).map((o) => o.text())).toEqual([
      expect.stringContaining("quark"),
      expect.stringContaining("kram"),
      expect.stringContaining("turm"),
      expect.stringContaining("Zwiebelturm"),
      expect.stringContaining("Pfannenwender"),
      expect.stringContaining("Kringelkram"),
    ]);
    // Badges on word rows: Wort des Tages on the wotd, Gerade beliebt on the trend rows.
    expect(options(w)[3]!.find('[aria-label="Wort des Tages"]').exists()).toBe(true);
    expect(options(w)[4]!.find('[aria-label="Gerade beliebt"]').exists()).toBe(true);
    expect(field(w).attributes("aria-activedescendant")).toBeUndefined();
    expect(options(w).every((o) => o.attributes("aria-selected") === "false")).toBe(true);

    key(w, "ArrowDown");
    await flushPromises();
    expect(field(w).attributes("aria-activedescendant")).toBe(options(w)[0]!.attributes("id"));
    expect(w.text()).toContain("Zufälliges Wort");
    expect(w.text()).toContain("Wort vorschlagen");
    expect(w.get('a[href="/wort"]').text()).toContain("Alle Wörter A–Z");
  });

  it("Del removes the active history entry, with the footer hint before", async () => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(["quark", "kram"]));
    const w = mountPanel();
    await settle();
    expect(w.text()).not.toContain("aus Verlauf entfernen");

    key(w, "ArrowDown");
    await flushPromises();
    expect(w.text()).toContain("Entf aus Verlauf entfernen");
    expect(key(w, "Delete").defaultPrevented).toBe(true);
    await settle();
    expect(JSON.parse(localStorage.getItem(HISTORY_KEY)!)).toEqual(["kram"]);
    expect(field(w).attributes("aria-activedescendant")).toBeUndefined();
  });

  it("„Verlauf löschen“ empties the history; a history row fills the field", async () => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(["quark", "kram"]));
    const w = mountPanel();
    await settle();
    await options(w)[1]!.trigger("click");
    expect((field(w).element as HTMLInputElement).value).toBe("kram");

    await field(w).setValue("");
    await settle();
    await w
      .findAll("button")
      .find((b) => b.text() === "Verlauf löschen")!
      .trigger("click");
    await settle();
    expect(localStorage.getItem(HISTORY_KEY)).toBeNull();
    expect(w.find('[aria-label="Zuletzt jesucht"]').exists()).toBe(false);
    expect(document.activeElement).toBe(field(w).element);
  });

  it("a failed context request is not cached: the next open asks again", async () => {
    stubFetch({ fail: true });
    const w = mountPanel();
    await settle();
    expect(w.findAll('[role="group"]')).toHaveLength(0);
    stubFetch();
    await w.setProps({ open: false });
    await w.setProps({ open: true });
    await settle();
    expect(w.findAll('[role="group"]').map((g) => g.attributes("aria-label"))).toEqual([
      "Heute",
      "Gerade beliebt",
    ]);
  });

  it("failed wotd/trend requests just drop their groups", async () => {
    stubFetch({ fail: true });
    const w = mountPanel();
    await settle();
    expect(w.findAll('[role="group"]')).toHaveLength(0);
    expect(w.text()).toContain("Alle Wörter A–Z");
  });
});

describe("QuickSearchPanel: typing (SPEC §21.2, §23)", () => {
  const twoHits = () =>
    mocks.runSearch.mockResolvedValue(
      result([], {
        rows: [
          { hit: hit("Quarkwolke", 1, { audio: "/media/quarkwolke.mp3" }), kind: "hit" },
          { hit: hit("Zwiebelturm", 3), kind: "hit" },
        ],
        total: 2,
      }),
    );

  it("groups, the action row, first row active, marks and the live region", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");

    expect(w.findAll('[role="group"]').map((g) => g.attributes("aria-label"))).toEqual([
      "Im Wort",
      "In der Bedeutung",
    ]);
    expect(options(w).at(-1)!.text()).toContain("Alle 2 Treffer anzeigen");
    expect(options(w).at(-1)!.text()).toContain("Mit Filtern und Sortierung");
    expect(field(w).attributes("aria-activedescendant")).toBe(options(w)[0]!.attributes("id"));
    expect(options(w)[0]!.find("mark").text()).toBe("Quark");
    expect(w.get('[aria-live="polite"]').text()).toBe("2 Treffer");
    // Key hints and the search page link once there is a query.
    expect(w.text()).toContain("navigieren");
    expect(w.text()).toContain("Strg");
    expect(
      w
        .findAll("a")
        .find((a) => a.text().includes("Zur Suchseite"))!
        .attributes("href"),
    ).toBe("/wort?q=quark");
    await settle(1500);
    expect(mocks.setMatomoSearch).toHaveBeenCalledWith("quark", "Word Search", 2);
  });

  it("no control inside an option; play plays and does not navigate", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");

    for (const o of options(w))
      for (const el of o.findAll("button, a, input")) expect(el.attributes("tabindex")).toBe("-1");
    const play = options(w)[0]!.get('[title="Quarkwolke anhören"]');
    await play.trigger("click");
    expect(mocks.toggleVoice).toHaveBeenCalledWith(
      "voice-1",
      "/media/quarkwolke.mp3",
      "quarkwolke",
    );
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("a click on a word option tracks it once with its rank", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    await options(w)[1]!.trigger("click");
    expect(mocks.navigate).toHaveBeenCalledWith("/wort/zwiebelturm");
    expect(mocks.trackEvent).toHaveBeenCalledExactlyOnceWith(
      "Search",
      "Result clicked",
      "zwiebelturm",
      2,
    );
  });

  it("Enter opens the active word, saves the query and closes", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");

    key(w, "ArrowDown");
    expect(key(w, "Enter").defaultPrevented).toBe(true);
    expect(mocks.navigate).toHaveBeenCalledWith("/wort/zwiebelturm");
    expect(mocks.trackEvent).toHaveBeenCalledWith("Search", "Result clicked", "zwiebelturm", 2);
    expect(w.emitted("close")).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem(HISTORY_KEY)!)).toEqual(["quark"]);
  });

  it("Enter inside the debounce acts on the current input, not the previous model", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    mocks.runSearch.mockResolvedValue(
      result([], { rows: [{ hit: hit("Pfannenwender", 1), kind: "hit" }], total: 1 }),
    );
    await field(w).setValue("pfann"); // no settle: the 120 ms debounce is still pending
    key(w, "Enter");
    await flushPromises();
    expect(mocks.navigate).toHaveBeenCalledTimes(1);
    expect(mocks.navigate).toHaveBeenCalledWith("/wort/pfannenwender");
    expect(JSON.parse(localStorage.getItem(HISTORY_KEY)!)).toEqual(["pfann"]);
  });

  it("Ctrl/⌘+Enter inside the debounce goes to the search page with the current input", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    await field(w).setValue("zwie");
    key(w, "Enter", { ctrlKey: true });
    await flushPromises();
    expect(mocks.navigate).toHaveBeenCalledWith("/wort?q=zwie");
  });

  it("a click on the list does not take the focus from the field", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    options(w)[0]!.element.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
  });

  it("Ctrl/⌘+Enter and the „Alle … Treffer“ row go to the search page with q", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");

    key(w, "Enter", { ctrlKey: true });
    expect(mocks.navigate).toHaveBeenLastCalledWith("/wort?q=quark");
    await options(w).at(-1)!.trigger("click");
    expect(mocks.navigate).toHaveBeenCalledTimes(2);
    expect(mocks.navigate).toHaveBeenLastCalledWith("/wort?q=quark");
  });

  it("Esc clears the field first, the second Esc is left to the dialog", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");

    expect(key(w, "Escape").defaultPrevented).toBe(true);
    await flushPromises();
    expect((field(w).element as HTMLInputElement).value).toBe("");
    expect(key(w, "Escape").defaultPrevented).toBe(false);
    expect(w.emitted("close")).toBeUndefined();
  });

  it("nothing found: Kalle, copy and „Wort vorschlagen“; announces „Keene Treffer“", async () => {
    mocks.runSearch.mockResolvedValue(result([]));
    const w = mountPanel();
    await settle();
    await type(w, "xyzzy");

    expect(w.get("h2").text()).toBe("Nüscht jefunden für „xyzzy“");
    expect(w.text()).toContain("Weder im Wort noch in den Bedeutungen.");
    expect(options(w).map((o) => o.text())).toEqual([
      expect.stringContaining("Wort vorschlagen: „xyzzy“"),
    ]);
    expect(w.get('[aria-live="polite"]').text()).toBe("Keene Treffer");
    expect(w.text()).not.toContain("Nach Bedeutung"); // KI rows are Task 18
  });

  it("nothing found: offers the suggestions as „Meinste“ links", async () => {
    mocks.runSearch.mockResolvedValue(result([], { suggestions: [ENTRIES[0]!, ENTRIES[1]!] }));
    const w = mountPanel();
    await settle();
    await type(w, "quarkwolk");

    const links = w.findAll(".maybe a");
    expect(links.map((a) => a.attributes("href"))).toEqual([
      "/wort/quarkwolke",
      "/wort/zwiebelturm",
    ]);
  });

  it("the esc button closes the dialog", async () => {
    const w = mountPanel();
    await settle();
    await w.get("button.esc").trigger("click");
    expect(w.emitted("close")).toHaveLength(1);
  });

  it("skeleton only after 300 ms while the index loads", async () => {
    mocks.getWordDb.mockReturnValue(new Promise(() => {}));
    const w = mountPanel();
    await field(w).setValue("quark");
    await settle(200);
    expect(w.find(".skeleton").exists()).toBe(false);
    await settle(200);
    expect(w.find(".skeleton").attributes("aria-busy")).toBe("true");
    expect(w.find(".skeleton").text()).toContain("Treffer laden …");
    expect(w.text()).not.toContain("Keene Treffer");
  });

  it("old hits stay while the next answer is pending", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    mocks.runSearch.mockReturnValue(new Promise(() => {}));
    await type(w, "quarkw");
    await settle(400);
    expect(w.text()).toContain("Quarkwolke");
    expect(w.find(".skeleton").exists()).toBe(false);
  });

  it("reopening starts with an empty field", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    await w.setProps({ open: false });
    await w.setProps({ open: true });
    await settle();
    expect((field(w).element as HTMLInputElement).value).toBe("");
    expect(w.text()).not.toContain("Quarkwolke");
  });

  it("reopening resets the debounce: old hits never flash for a new first keystroke", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    await w.setProps({ open: false });
    await w.setProps({ open: true });
    await field(w).setValue("q"); // inside the debounce window: the old "quark" must not come back
    await vi.advanceTimersByTimeAsync(60);
    expect(w.text()).not.toContain("Quarkwolke");
  });

  it("a repeated search of the same query is tracked again", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    await vi.advanceTimersByTimeAsync(6000);
    await field(w).setValue("");
    await settle();
    await type(w, "quark");
    await vi.advanceTimersByTimeAsync(6000);
    expect(mocks.setMatomoSearch).toHaveBeenCalledTimes(2);
  });

  it("a failed index shows only the error strip: no old rows, no aria-controls", async () => {
    twoHits();
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    expect(field(w).attributes("aria-controls")).toBe("schnellsuche-liste");
    mocks.runSearch.mockRejectedValue(new Error("boom"));
    await type(w, "quarkw");
    expect(options(w)).toHaveLength(0);
    expect(w.find(".none").exists()).toBe(false);
    expect(field(w).attributes("aria-controls")).toBeUndefined();
    expect(field(w).attributes("aria-activedescendant")).toBeUndefined();
  });

  it("mobile: Abbrechen instead of esc, short placeholder", async () => {
    const w = mountPanel({ wide: false });
    await settle();
    expect(field(w).attributes("placeholder")).toBe("Wort oder Bedeutung");
    await w
      .findAll("button")
      .find((b) => b.text() === "Abbrechen")!
      .trigger("click");
    expect(w.emitted("close")).toHaveLength(1);
    const desk = mountPanel();
    expect(field(desk).attributes("placeholder")).toBe("Such ’n Wort oder wat et bedeutet");
    expect(desk.findAll("button").some((b) => b.text() === "esc Schließen")).toBe(true);
  });
});

describe("QuickSearchPanel: errors and announcements", () => {
  const twoRows = () =>
    mocks.runSearch.mockResolvedValue(
      result([], { rows: [{ hit: hit("Quarkwolke", 1), kind: "hit" }], total: 1 }),
    );

  it("a successful run clears a failed one; the retry does not reload the index", async () => {
    twoRows();
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    mocks.runSearch.mockRejectedValueOnce(new Error("boom"));
    await type(w, "quarkw");
    expect(w.find(".c-search-load-state").exists()).toBe(true);
    const loads = mocks.fetchSearchIndex.mock.calls.length;

    await w.get(".c-search-load-state .retry").trigger("click");
    await settle();
    expect(w.find(".c-search-load-state").exists()).toBe(false);
    expect(options(w)).toHaveLength(2); // the hit and „Alle Treffer“
    expect(mocks.fetchSearchIndex).toHaveBeenCalledTimes(loads);
  });

  it("announces the same text again after a new search", async () => {
    mocks.runSearch.mockResolvedValue(result([]));
    const w = mountPanel();
    await settle();
    await type(w, "xyzzy");
    await settle(600);
    const region = w.get('[aria-live="polite"]').element;
    expect(region.textContent).toBe("Keene Treffer");
    const changes: MutationRecord[] = [];
    const observer = new MutationObserver((list) => changes.push(...list));
    observer.observe(region, { characterData: true, childList: true, subtree: true });
    await type(w, "xyzzyy");
    await settle(600);
    observer.disconnect();
    expect(region.textContent).toBe("Keene Treffer");
    expect(changes.length).toBeGreaterThanOrEqual(2); // cleared, then set again
  });

  it("Enter while the index still loads says so instead of doing nothing", async () => {
    mocks.getWordDb.mockReturnValue(new Promise(() => {}));
    const w = mountPanel();
    await field(w).setValue("quark");
    key(w, "Enter");
    await settle();
    expect(w.get('[aria-live="polite"]').text()).toBe("Wörter werden noch jeladen …");
  });
});

describe("QuickSearchPanel: races and key targets", () => {
  const one = (name: string) =>
    result([], { rows: [{ hit: hit(name, 1), kind: "hit" }], total: 1 });

  it("an older answer that arrives late is dropped", async () => {
    const old = deferred<ReturnType<typeof one>>();
    const w = mountPanel();
    await settle();
    mocks.runSearch.mockReturnValueOnce(old.promise).mockResolvedValue(one("Pfannenwender"));
    await type(w, "zw");
    await type(w, "pfann");
    old.resolve(one("Quarkwolke"));
    await settle();
    expect(options(w)[0]!.text()).toContain("Pfannenwender");
    expect(w.text()).not.toContain("Quarkwolke");
  });

  it("an older failure that arrives late shows no error", async () => {
    const old = deferred<ReturnType<typeof one>>();
    const w = mountPanel();
    await settle();
    mocks.runSearch.mockReturnValueOnce(old.promise).mockResolvedValue(one("Pfannenwender"));
    await type(w, "zw");
    await type(w, "pfann");
    old.reject(new Error("late"));
    await settle();
    expect(reportError).not.toHaveBeenCalled();
    expect(w.find(".c-search-load-state").exists()).toBe(false);
  });

  it("keys pressed on anything but the field are not the list's business", async () => {
    mocks.runSearch.mockResolvedValue(one("Quarkwolke"));
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    const before = field(w).attributes("aria-activedescendant");
    const e = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key: "ArrowDown" });
    w.get("button.clear").element.dispatchEvent(e);
    await flushPromises();
    expect(e.defaultPrevented).toBe(false);
    expect(field(w).attributes("aria-activedescendant")).toBe(before);
  });

  it("Enter inside the debounce does nothing when the input changed again while it searched", async () => {
    mocks.runSearch.mockResolvedValue(one("Quarkwolke"));
    const w = mountPanel();
    await settle();
    await type(w, "quark");
    const slow = deferred<ReturnType<typeof one>>();
    mocks.runSearch.mockReturnValueOnce(slow.promise);
    await field(w).setValue("pfann");
    key(w, "Enter");
    await flushPromises();
    await field(w).setValue("zwie");
    slow.resolve(one("Pfannenwender"));
    await flushPromises();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});

describe("QuickSearchPanel: meaning search rows (SPEC §21.2, §21.4)", () => {
  const Q = "kleines Gebäck zum Kaffee";
  /** A fake Prompt API on globalThis; `prompt` answers with the given implementation. */
  function model(prompt: () => Promise<string>, availability = "available") {
    const monitor = new EventTarget();
    const clone = { destroy: vi.fn(), prompt: vi.fn(prompt) };
    const base = { clone: vi.fn(async () => clone), destroy: vi.fn() };
    const create = vi.fn(async (o: { monitor?: (m: EventTarget) => void }) => {
      o.monitor?.(monitor);
      return base;
    });
    vi.stubGlobal("LanguageModel", { availability: vi.fn(async () => availability), create });
    return { create, monitor };
  }
  const answer = (...slugs: string[]) => JSON.stringify({ slugs });
  const groups = (w: W) => w.findAll('[role="group"]').map((g) => g.attributes("aria-label"));
  const texts = (w: W) => options(w).map((o) => o.text());
  const hitsFor = () =>
    mocks.runSearch.mockResolvedValue(
      result([], { rows: [{ hit: hit("Quarkwolke", 3), kind: "hit" }], total: 1 }),
    );
  const open = async (q = Q) => {
    hitsFor();
    const w = mountPanel();
    await settle();
    await type(w, q);
    // The KI module loads on a real dynamic import: under load it takes longer than a flush.
    if ("LanguageModel" in globalThis)
      await vi.waitFor(() => {
        expect(groups(w)[0]).toBe("Klingt nach ’ner Beschreibung");
        expect(w.find("span[hidden]").exists()).toBe(true); // the KI component itself is lazy too
      });
    return w;
  };

  it("without LanguageModel: no KI row, group or component, and its module is never loaded", async () => {
    const w = await open();
    expect(w.text()).not.toContain("Nach Bedeutung");
    expect(w.find("span[hidden]").exists()).toBe(false);
    expect(mocks.semanticLoaded).not.toHaveBeenCalled();
    // Shift+Enter does nothing
    const before = texts(w);
    key(w, "Enter", { shiftKey: true });
    await settle();
    expect(texts(w)).toEqual(before);
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("re-detects the model when the persisted dialog opens while it was not available", async () => {
    model(async () => answer("kringelkram"), "downloadable");
    const w = await open();
    await vi.waitFor(() => expect(w.find("span[hidden]").exists()).toBe(true));
    key(w, "Enter");
    await settle();
    expect(w.text()).toContain("Einmal dit KI-Modell laden?");

    // The download finished while the dialog stayed mounted but closed.
    vi.mocked(LanguageModel.availability).mockResolvedValue("available");
    await w.setProps({ open: false });
    await w.setProps({ open: true });
    await type(w, Q);
    await vi.waitFor(() => expect(w.find("span[hidden]").exists()).toBe(true));
    key(w, "Enter");
    await settle();
    // Available now: Enter runs the search instead of asking for the download again.
    await vi.waitFor(() => expect(groups(w)[0]).toBe("Nach Bedeutung"));
    expect(w.text()).not.toContain("Einmal dit KI-Modell laden?");
  });

  it("re-detects the model on pageshow from the bfcache, not on a plain pageshow", async () => {
    model(async () => answer("kringelkram"), "downloadable");
    const w = await open();
    await vi.waitFor(() => expect(w.find("span[hidden]").exists()).toBe(true));
    key(w, "Enter");
    await settle();
    expect(w.text()).toContain("Einmal dit KI-Modell laden?");

    // The download finished while the page sat in the bfcache.
    vi.mocked(LanguageModel.availability).mockClear();
    vi.mocked(LanguageModel.availability).mockResolvedValue("available");
    pageshow(false);
    await settle();
    expect(LanguageModel.availability).not.toHaveBeenCalled();
    expect(w.text()).toContain("Einmal dit KI-Modell laden?");

    pageshow(true);
    await settle();
    expect(LanguageModel.availability).toHaveBeenCalled();
    // The stale confirm is gone: the offer row is back and Enter searches without asking again.
    expect(w.text()).not.toContain("Einmal dit KI-Modell laden?");
    expect(options(w)[0]!.text()).toContain(`Nach Bedeutung suchen: „${Q}“`);
    key(w, "Enter");
    await settle();
    await vi.waitFor(() => expect(groups(w)[0]).toBe("Nach Bedeutung"));
  });

  it("the newest availability probe wins over a slower older one", async () => {
    model(async () => answer("kringelkram"));
    const w = await open();
    await vi.waitFor(() => expect(w.find("span[hidden]").exists()).toBe(true));
    const slow = deferred<string>();
    vi.mocked(LanguageModel.availability)
      .mockImplementationOnce(() => slow.promise as never)
      .mockImplementationOnce(async () => "available");
    pageshow();
    pageshow();
    await settle();
    slow.resolve("downloadable"); // the older probe answers last and must not win
    await settle();
    key(w, "Enter");
    await settle();
    await vi.waitFor(() => expect(groups(w)[0]).toBe("Nach Bedeutung"));
    expect(w.text()).not.toContain("Einmal dit KI-Modell laden?");
  });

  it("a failed probe keeps the KI row and is reported only online", async () => {
    model(async () => answer("kringelkram"));
    const w = await open();
    await vi.waitFor(() => expect(w.find("span[hidden]").exists()).toBe(true));
    key(w, "Enter"); // a running answer must survive the failed probe
    await settle();
    await vi.waitFor(() => expect(groups(w)[0]).toBe("Nach Bedeutung"));

    vi.mocked(LanguageModel.availability).mockRejectedValue(new Error("probe broke"));
    pageshow();
    await settle();
    expect(reportError).toHaveBeenCalledTimes(1);
    expect(groups(w)[0]).toBe("Nach Bedeutung");
    expect(w.find("span[hidden]").exists()).toBe(true);

    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    pageshow();
    await settle();
    expect(reportError).toHaveBeenCalledTimes(1);
    vi.restoreAllMocks();
  });

  it("an answer without a word shows „Nüscht Passendet jefunden“, not the offer row again", async () => {
    model(async () => answer());
    const w = await open();
    key(w, "Enter");
    await vi.waitFor(() => expect(w.text()).toContain("Nüscht Passendet jefunden"));
    expect(w.text()).toContain("Ooch nach Bedeutung passt keen Wort so richtig");
    expect(texts(w).some((t) => t.includes("Nach Bedeutung suchen"))).toBe(false);
    expect(groups(w)).not.toContain("Nach Bedeutung");
    // Keyword hits are there: the strip says it (one announcer only: the live region, not a role="status")
    expect(w.find(".ki-none").exists()).toBe(true);
    expect(w.find('.ki-none[role="status"]').exists()).toBe(false);
    await settle(600);
    expect(w.get('[aria-live="polite"]').text()).toBe("Nüscht Passendet jefunden");
    // The row stays as the visible retry, which asks again (an empty answer is not cached)
    expect(options(w)[0]!.text()).toContain("Nochmal nach Bedeutung suchen");
    key(w, "Enter");
    await settle();
    await vi.waitFor(() => expect(w.find(".ki-none").exists()).toBe(true));
  });

  it("an answer without a word and without keyword hits: the nothing-found block says it", async () => {
    model(async () => answer());
    mocks.runSearch.mockResolvedValue(result([]));
    const w = mountPanel();
    await settle();
    await type(w, Q);
    await vi.waitFor(() => expect(w.find("span[hidden]").exists()).toBe(true));
    expect(w.get("h2").text()).toBe(`Nüscht jefunden für „${Q}“`);
    key(w, "Enter");
    await settle();
    await vi.waitFor(() => expect(w.get("h2").text()).toBe("Nüscht Passendet jefunden"));
    expect(w.find(".ki-none").exists()).toBe(false);
    await settle(600);
    expect(w.get('[aria-live="polite"]').text()).toBe("Nüscht Passendet jefunden");
  });

  it("Enter on a running KI row does nothing, the search is not started twice", async () => {
    const hanging = vi.fn(() => new Promise<string>(() => {}));
    model(hanging);
    const w = await open();
    key(w, "Enter");
    await vi.waitFor(() => expect(hanging).toHaveBeenCalledTimes(1));
    key(w, "Enter");
    await settle();
    expect(hanging).toHaveBeenCalledTimes(1);
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("an empty answer keeps the cursor where it was", async () => {
    model(async () => answer());
    const w = await open();
    key(w, "ArrowDown"); // onto the first word row
    await flushPromises();
    const id = options(w)[1]!.attributes("id");
    key(w, "Enter", { shiftKey: true });
    await settle();
    await vi.waitFor(() => expect(w.find(".ki-none").exists()).toBe(true));
    expect(field(w).attributes("aria-activedescendant")).toBe(id);
  });

  it("no candidates from an empty index is an error row (retryable), not „Nüscht Passendet“", async () => {
    model(async () => answer("kringelkram"));
    mocks.fetchSearchIndex.mockResolvedValue([]);
    const w = await open();
    key(w, "Enter");
    await settle();
    await vi.waitFor(() =>
      expect(options(w)[0]!.text()).toContain("Hat nich jeklappt. Nochmal versuchen"),
    );
    expect(w.find(".ki-none").exists()).toBe(false);
  });

  it("offers the row from 3 words, preselected; Enter runs; the answer becomes the group on top", async () => {
    const answered = deferred<string>();
    model(() => answered.promise);
    const w = await open();

    expect(groups(w)[0]).toBe("Klingt nach ’ner Beschreibung");
    expect(options(w)[0]!.text()).toContain(`Nach Bedeutung suchen: „${Q}“`);
    expect(options(w)[0]!.attributes("aria-selected")).toBe("true");

    // Enter reaches the KI component through a template ref: wait until its lazy chunk is mounted.
    await vi.waitFor(() => expect(w.find("span[hidden]").exists()).toBe(true));
    key(w, "Enter");
    await settle();
    // The lazy KI chunk may still be loading under parallel load: wait for the state instead of a fixed flush.
    await vi.waitFor(() => expect(options(w)[0]!.text()).toContain("Ick such nach Bedeutung …"));
    expect(options(w)[0]!.text()).toContain(`Chrome-KI vergleicht „${Q}“ mit den Bedeutungen`);
    expect(w.find(".bar").exists()).toBe(true);

    answered.resolve(answer("zwiebelturm", "unbekannt", "kringelkram", "pfannenwender"));
    await settle();
    await vi.waitFor(() => expect(groups(w)[0]).toBe("Nach Bedeutung"));
    expect(w.text()).toContain("Chrome-KI, lokal in deinem Browser");
    const kiRows = options(w).filter((o) => o.attributes("id")!.includes("-ki-"));
    expect(kiRows.map((o) => o.text())).toEqual([
      expect.stringContaining("Zwiebelturm"),
      expect.stringContaining("Kringelkram"),
      expect.stringContaining("Pfannenwender"),
    ]); // unknown slug dropped, at most 3
    expect(texts(w).some((t) => t.includes("Nach Bedeutung suchen"))).toBe(false);
    expect(kiRows[0]!.attributes("aria-selected")).toBe("true");
    expect(w.text()).not.toContain("Warum");
  });

  it("Shift+Enter starts the search under 3 words, also right after typing", async () => {
    const { create } = model(async () => answer("kringelkram"));
    hitsFor();
    const w = mountPanel();
    await settle();
    // The KI component mounts after a lazy import; Shift+Enter before that finds no `ki` ref and does nothing.
    await vi.waitFor(() => expect(w.find("span[hidden]").exists()).toBe(true));
    await field(w).setValue("backwerk"); // inside the debounce
    key(w, "Shift", { shiftKey: true });
    const e = key(w, "Enter", { shiftKey: true });
    await settle();
    expect(e.defaultPrevented).toBe(true);
    expect(create).toHaveBeenCalledTimes(1);
    expect(mocks.semanticCandidates).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      expect.objectContaining({ q: "backwerk" }),
    );
    expect(groups(w)[0]).toBe("Nach Bedeutung");
  });

  it("drops an answer for an older query and for a closed dialog", async () => {
    const first = deferred<string>();
    model(() => first.promise);
    const w = await open();
    key(w, "Enter");
    await settle();
    expect(options(w)[0]!.text()).toContain("Ick such nach Bedeutung …");

    await type(w, `${Q} jetzt`); // a newer query
    first.resolve(answer("zwiebelturm"));
    await settle();
    expect(groups(w)).not.toContain("Nach Bedeutung");
    expect(options(w)[0]!.text()).toContain(`Nach Bedeutung suchen: „${Q} jetzt“`);

    const second = deferred<string>();
    model(() => second.promise);
    await w.setProps({ open: false });
    await w.setProps({ open: true });
    await settle();
    await type(w, Q);
    key(w, "Enter");
    await settle();
    await w.setProps({ open: false }); // closed while it runs
    second.resolve(answer("zwiebelturm"));
    await settle();
    await w.setProps({ open: true });
    await settle();
    await type(w, Q);
    expect(groups(w)).not.toContain("Nach Bedeutung");
  });

  it("create rejects: one error row, Enter tries again", async () => {
    const { create } = model(async () => answer("zwiebelturm"));
    // the offer pre-warms the base once (swallowed), the click then fails
    create
      .mockRejectedValueOnce(new Error("no model"))
      .mockRejectedValueOnce(new Error("no model"));
    const w = await open();
    key(w, "Enter");
    await settle();
    expect(options(w)[0]!.text()).toContain("Hat nich jeklappt. Nochmal versuchen");
    await settle(600); // the announcements are throttled
    expect(w.get('[aria-live="polite"]').text()).toBe("Hat nich jeklappt");
    key(w, "Enter");
    await settle();
    expect(groups(w)[0]).toBe("Nach Bedeutung");
  });

  it("download needed: asks first, Enter loads and names the share", async () => {
    const answered = deferred<string>();
    const { monitor } = model(() => answered.promise, "downloadable");
    const w = await open();
    key(w, "Enter");
    await settle();
    expect(options(w)[0]!.text()).toContain("Einmal dit KI-Modell laden?");
    key(w, "Enter");
    await settle();
    expect(options(w)[0]!.text()).toContain("Ick such nach Bedeutung …");
    monitor.dispatchEvent(Object.assign(new Event("downloadprogress"), { loaded: 0.4 }));
    await settle();
    expect(options(w)[0]!.text()).toContain("Chrome lädt einmalig sein KI-Modell … 40 %");
    answered.resolve(answer("zwiebelturm"));
    await settle();
    expect(groups(w)[0]).toBe("Nach Bedeutung");
  });

  it("keeps the listbox semantics: rows are options in groups, activedescendant follows", async () => {
    model(async () => answer("zwiebelturm"));
    const w = await open();
    key(w, "Enter");
    await settle();
    expect(w.findAll('[role="listbox"] [role="option"]').length).toBe(options(w).length);
    expect(field(w).attributes("aria-activedescendant")).toBe(options(w)[0]!.attributes("id"));
  });
});
