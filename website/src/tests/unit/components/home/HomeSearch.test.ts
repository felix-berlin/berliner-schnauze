import type { SearchEntry } from "@lib/search/types";

import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { entry as baseEntry } from "../search/fixtures";

// Invented entries, the real full-text search on top of the mocked index fetch.
const entry = (
  slug: string,
  berlinerisch: string,
  translations: string[],
  alternatives: { kind: "family" | "short" | "spelling" | null; word: string }[] = [],
): SearchEntry =>
  baseEntry(berlinerisch, {
    alternatives,
    slug,
    wordProperties: {
      ...baseEntry(berlinerisch).wordProperties,
      alternativeWords: alternatives.map((a) => a.word),
      translations,
    },
  });

const INDEX = [
  entry("kroemelkiste", "Krömelkiste", ["Brotkasten"]),
  entry("kroemelchen", "Krömelchen", ["Brösel"]),
  entry("schnuppel", "Schnuppel", ["kleines Gebäck"]),
  entry("knatterbeutel", "Knatterbeutel", ["Gebäcktüte"]),
  entry("tueddelkram", "Tüddelkram", ["Krimskrams"], [{ kind: "spelling", word: "Dudelkram" }]),
  entry("puempel", "Pümpel", ["Saugglocke"], [{ kind: null, word: "Pumpelchen" }]),
  entry("broesling", "Brösling", ["Rest"]),
  entry("dusselbert", "Dusselbert", ["dummer Mensch"]),
  {
    ...entry("schrumpe", "Schrumpe", ["Rest"]),
    form: { length: 8, soundex: "S651", syllables: 2 },
  },
  ...Array.from({ length: 8 }, (_, i) => entry(`zappel${i}`, `Zappel${i}`, ["Zappelei"])),
];

const fetchSearchIndex = vi.fn(() => Promise.resolve(INDEX));
vi.mock("@services/searchIndex.ts", () => ({ fetchSearchIndex }));

const reportError = vi.fn();
vi.mock("@utils/reportError.ts", () => ({ reportError }));

const trackEvent = vi.fn();
const setMatomoSearch = vi.fn();
vi.mock("@utils/analytics", () => ({ setMatomoSearch, trackEvent }));
const navigate = vi.fn();
vi.mock("@utils/homeSearch.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@utils/homeSearch.ts")>()),
  navigate,
}));

let wrapper: VueWrapper | undefined;

async function mountSearch() {
  // Fresh modules: the shared index is a module-level single-flight.
  const { default: HomeSearch } = await import("@components/home/HomeSearch.vue");
  wrapper = mount(HomeSearch, { attachTo: document.body });
  return wrapper;
}

const input = (w: VueWrapper) => w.get("input");

/** Focus, type a query and let the 150 ms debounce and the async search settle. */
async function type(w: VueWrapper, value: string) {
  (input(w).element as HTMLInputElement).focus();
  await input(w).setValue(value);
  await vi.advanceTimersByTimeAsync(150);
  await flushPromises();
  await vi.advanceTimersByTimeAsync(0);
  await flushPromises();
}

const options = (w: VueWrapper) => w.findAll('[role="option"]');

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  fetchSearchIndex.mockClear();
  navigate.mockClear();
  trackEvent.mockClear();
  setMatomoSearch.mockClear();
  reportError.mockClear();
});

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  vi.useRealTimers();
});

describe("HomeSearch", () => {
  it("renders a plain GET search form with a hidden label", async () => {
    const w = await mountSearch();
    const form = w.get("form");
    expect(form.attributes()).toMatchObject({ action: "/wort", method: "get", role: "search" });
    expect(input(w).attributes()).toMatchObject({
      name: "q",
      placeholder: "Wat suchste? Wort, Satz oder Bedeutung",
      role: "combobox",
      type: "search",
    });
    expect(w.get(`label[for="${input(w).attributes("id")}"]`).text()).toBe("Wort suchen");
    expect(w.get('button[type="submit"]').attributes("aria-label")).toBe("Suchen");
  });

  it("shows a short placeholder below tablet width", async () => {
    vi.stubGlobal("matchMedia", (media: string) =>
      Object.assign(new EventTarget(), { matches: false, media }),
    );
    const w = await mountSearch();
    await flushPromises();
    expect(input(w).attributes("placeholder")).toBe("Wort oder Satz");
    vi.unstubAllGlobals();
  });

  it("does not fetch the index on mount, only on first focus", async () => {
    const w = await mountSearch();
    await flushPromises();
    expect(fetchSearchIndex).not.toHaveBeenCalled();
    await input(w).trigger("focus");
    expect(fetchSearchIndex).toHaveBeenCalled(); // the real one fetches once per page
  });

  it("shows no list and fetches nothing below 2 characters", async () => {
    const w = await mountSearch();
    // Typing without the focus event: the input alone must not load the index.
    await input(w).setValue("k");
    await vi.advanceTimersByTimeAsync(150);
    await flushPromises();
    expect(fetchSearchIndex).not.toHaveBeenCalled();
    expect(w.find('[role="listbox"]').exists()).toBe(false);
    expect(input(w).attributes("aria-expanded")).toBe("false");
  });

  it("debounces the search by 150 ms", async () => {
    const w = await mountSearch();
    await input(w).setValue("krö");
    (input(w).element as HTMLInputElement).focus();
    await vi.advanceTimersByTimeAsync(149);
    await flushPromises();
    expect(options(w)).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);
    await flushPromises();
    await vi.advanceTimersByTimeAsync(0);
    await flushPromises();
    expect(options(w).length).toBeGreaterThan(0);
  });

  it("names the kind of an alternative word in its group label and marks the word", async () => {
    const w = await mountSearch();
    await type(w, "dudelkram");
    const groups = w.findAll('[role="group"]');
    expect(groups).toHaveLength(1);
    expect(groups[0]!.text()).toContain("Gefunden über die Schreibweise");
    expect(groups[0]!.text()).toContain("Tüddelkram");
    expect(groups[0]!.find("mark").text().toLowerCase()).toBe("dudelkram");
  });

  it("falls back to the plain label for an alternative word without a kind", async () => {
    const w = await mountSearch();
    await type(w, "pumpelchen");
    const label = w.get('[role="group"] .label').text();
    expect(label).toBe("Gefunden über");
  });

  it("groups lemma and meaning hits with marks", async () => {
    const w = await mountSearch();
    await type(w, "brö");
    const groups = w.findAll('[role="group"]');
    expect(groups.map((g) => g.text())).toEqual([
      expect.stringContaining("Berlinerisch"),
      expect.stringContaining("Gefunden über Hochdeutsch"),
    ]);
    expect(groups).toHaveLength(2);
    expect(groups[0]!.text()).toContain("Brösling");
    expect(groups[1]!.text()).toContain("Krömelchen");
    expect(groups[1]!.find("mark").text()).toBe("Brö");
    expect(w.text()).toContain("Treffer für „brö“");
    expect(input(w).attributes("aria-expanded")).toBe("true");
  });

  it("shows at most 6 entries and links all hits", async () => {
    const w = await mountSearch();
    await type(w, "zappel");
    expect(options(w)).toHaveLength(6);
    const all = w.get('a[href="/wort?q=zappel"]');
    expect(all.text()).toContain("Alle 8 Treffer für „zappel“");
  });

  it("moves the active option with the arrow keys, wrapping", async () => {
    const w = await mountSearch();
    await type(w, "zappel");
    const ids = options(w).map((o) => o.attributes("id"));
    await input(w).trigger("keydown", { key: "ArrowDown" });
    expect(input(w).attributes("aria-activedescendant")).toBe(ids[0]);
    expect(options(w)[0]!.attributes("aria-selected")).toBe("true");
    await input(w).trigger("keydown", { key: "ArrowUp" });
    expect(input(w).attributes("aria-activedescendant")).toBe(ids[5]);
    await input(w).trigger("keydown", { key: "ArrowDown" });
    expect(input(w).attributes("aria-activedescendant")).toBe(ids[0]);
  });

  it("opens the active word on Enter", async () => {
    const w = await mountSearch();
    await type(w, "zappel");
    await input(w).trigger("keydown", { key: "ArrowDown" });
    await input(w).trigger("keydown", { key: "Enter" });
    expect(navigate).toHaveBeenCalledWith(expect.stringMatching(/^\/wort\/zappel\d$/));
  });

  it("submits to the search page on Enter without a selection, encoded", async () => {
    const w = await mountSearch();
    await input(w).setValue("  Straße über ");
    await input(w).trigger("keydown", { key: "Enter" });
    expect(navigate).toHaveBeenCalledWith("/wort?q=Stra%C3%9Fe%20%C3%BCber");
  });

  it("does not navigate for an empty or blank query", async () => {
    const w = await mountSearch();
    await input(w).setValue("   ");
    await input(w).trigger("keydown", { key: "Enter" });
    await w.get("form").trigger("submit");
    expect(navigate).not.toHaveBeenCalled();
  });

  it("closes the list on Escape and clears on a second Escape", async () => {
    const w = await mountSearch();
    await type(w, "zappel");
    await input(w).trigger("keydown", { key: "Escape" });
    expect(input(w).attributes("aria-expanded")).toBe("false");
    expect(w.find('[role="listbox"]').exists()).toBe(false);
    await input(w).trigger("keydown", { key: "Escape" });
    expect((input(w).element as HTMLInputElement).value).toBe("");
  });

  it("closes the list when the field loses the focus and keeps the query", async () => {
    const w = await mountSearch();
    await type(w, "zappel");
    expect(input(w).attributes("aria-expanded")).toBe("true");
    await input(w).trigger("blur");
    expect(input(w).attributes("aria-expanded")).toBe("false");
    expect(w.find('[role="listbox"]').exists()).toBe(false);
    expect((input(w).element as HTMLInputElement).value).toBe("zappel");
  });

  it("shows the clear button only with text; it clears and keeps focus", async () => {
    const w = await mountSearch();
    expect(w.find('[aria-label="Eingabe löschen"]').exists()).toBe(false);
    await type(w, "zappel");
    const clear = w.get('[aria-label="Eingabe löschen"]');
    await clear.trigger("click");
    expect((input(w).element as HTMLInputElement).value).toBe("");
    expect(document.activeElement).toBe(input(w).element);
    expect(w.find('[role="listbox"]').exists()).toBe(false);
    expect(w.find('[aria-label="Eingabe löschen"]').exists()).toBe(false);
  });

  it("focuses the field on / but not while typing in another field", async () => {
    const w = await mountSearch();
    const other = document.createElement("input");
    document.body.append(other);
    other.focus();
    other.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "/" }));
    expect(document.activeElement).toBe(other);

    other.blur();
    // Stands in for the header's window listener that opens the search modal.
    const header = vi.fn();
    window.addEventListener("keydown", header);
    const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key: "/" });
    document.body.dispatchEvent(event);
    window.removeEventListener("keydown", header);
    expect(document.activeElement).toBe(input(w).element);
    expect(event.defaultPrevented).toBe(true);
    expect(header).not.toHaveBeenCalled();
    other.remove();
  });

  it("shows the no-hit state with similar words and a suggestion link", async () => {
    const w = await mountSearch();
    await type(w, "schnupel");
    expect(w.find('[role="listbox"]').exists()).toBe(false);
    const status = w.get('[role="status"]');
    expect(status.text()).toContain("Nüscht jefunden für „schnupel“");
    expect(status.text()).toContain("Meintest du");
    expect(status.get('a[href="/wort/schnuppel"]').text()).toBe("Schnuppel");
    const add = status.get('a[href="/wort-vorschlagen?wort=schnupel"]');
    expect(add.text()).toContain("„schnupel“ als Wort vorschlagen");
    expect(add.text()).toContain("Kennste dit? Dann trag et ein.");
  });

  it("names a word that only sounds alike as did-you-mean, not as a hit", async () => {
    const w = await mountSearch();
    await type(w, "schrumpö");
    expect(options(w)).toHaveLength(0);
    expect(w.get('[role="status"]').text()).toContain("Meintest du Schrumpe?");
  });

  it("puts no sound-alike above a meaning hit", async () => {
    const form = { length: 8, soundex: "A122", syllables: 2 };
    fetchSearchIndex.mockResolvedValue([
      { ...entry("abjachern", "Abjachern", ["hetzen"]), form },
      entry("abklappern", "Abklappern", ["absuchen"]),
    ]);
    const w = await mountSearch();
    await type(w, "absuchen");
    expect(options(w).map((o) => o.attributes("href"))).toEqual(["/wort/abklappern"]);
    fetchSearchIndex.mockImplementation(() => Promise.resolve(INDEX));
  });

  it("counts and lists what the search page does, without the articles if need be", async () => {
    const w = await mountSearch();
    await type(w, "ein dummer Mensch");
    expect(options(w).map((o) => o.attributes("href"))).toEqual(["/wort/dusselbert"]);
    expect(w.get('[role="group"] .label').text()).toBe("Gefunden über Hochdeutsch");
    expect(w.get("mark").text()).toBe("dummer Mensch");
    expect(w.get(".all").text()).toMatch(/^1 Treffer für „ein dummer Mensch“/);
  });

  it("shows the meaning that matched, not the first one", async () => {
    const twoMeanings = [entry("trottelbert", "Trottelbert", ["Tollpatsch", "dummer Kerl"])];
    fetchSearchIndex.mockImplementation(() => Promise.resolve(twoMeanings));
    const w = await mountSearch();
    await type(w, "ein dummer Kerl");
    expect(options(w)[0]!.text()).toContain("dummer Kerl");
    fetchSearchIndex.mockImplementation(() => Promise.resolve(INDEX));
  });

  it("lists nothing for a query without letters", async () => {
    const w = await mountSearch();
    await type(w, "1860");
    expect(options(w)).toHaveLength(0);
    expect(w.text()).toContain("Nüscht jefunden");
  });

  it("drops the answer to an older query that arrives late", async () => {
    const run = await import("@lib/search/run");
    const real = run.runSearch;
    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    const spy = vi.spyOn(run, "runSearch").mockImplementationOnce(async (...args) => {
      await gate;
      return real(...args);
    });
    const w = await mountSearch();
    await type(w, "schnuppel");
    await type(w, "zappel");
    expect(w.get(".all").text()).toContain("„zappel“");
    release();
    await flushPromises();
    expect(spy).toHaveBeenCalledTimes(2);
    expect(options(w)[0]!.attributes("href")).toBe("/wort/zappel0");
    expect(w.get(".all").text()).toContain("„zappel“");
    spy.mockRestore();
  });

  it("leads an unknown sentence to its words", async () => {
    const w = await mountSearch();
    await type(w, "Brotkasten xx Saugglocke");
    const status = w.get('[role="status"]');
    expect(status.text()).toContain("Aber Wörter daraus: brotkasten, saugglocke");
    const link = status.get(".all");
    expect(link.text()).toBe("Wort für Wort nachschlagen");
    expect(link.attributes("href")).toBe("/wort?q=Brotkasten%20xx%20Saugglocke");
    expect(status.text()).not.toContain("Nach Bedeutung suchen");
  });

  it("offers the meaning search from 3 words on, with Chrome's AI only", async () => {
    vi.stubGlobal("LanguageModel", { availability: () => Promise.resolve("available") });
    const w = await mountSearch();
    await vi.dynamicImportSettled();
    await type(w, "ein dummer Mensch");
    expect(w.text()).toContain("Nach Bedeutung suchen");
    await type(w, "Brotkasten xx Saugglocke");
    expect(w.get('[role="status"]').text()).toContain("Nach Bedeutung suchen");
    await type(w, "zappel");
    expect(w.text()).not.toContain("Nach Bedeutung suchen");
    vi.unstubAllGlobals();
  });

  it("omits the did-you-mean line without close lemmas", async () => {
    const w = await mountSearch();
    await type(w, "qqqqqqqq");
    const status = w.get('[role="status"]');
    expect(status.text()).toContain("Nüscht jefunden");
    expect(status.text()).not.toContain("Meintest du");
  });

  it("says so and reports when the index cannot load, instead of showing an empty list", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    fetchSearchIndex.mockRejectedValue(new Error("offline"));
    const w = await mountSearch();
    await type(w, "kroem");
    expect(w.get('[role="status"]').text()).toContain("nich erreichbar");
    expect(options(w)).toHaveLength(0);
    expect(reportError).toHaveBeenCalledTimes(1);

    // Back in the field the same text is tried again.
    fetchSearchIndex.mockImplementation(() => Promise.resolve([entry("kroemel", "Kroemel", [])]));
    await input(w).trigger("focus");
    await flushPromises();
    await vi.advanceTimersByTimeAsync(0);
    await flushPromises();
    expect(options(w)).toHaveLength(1);
    fetchSearchIndex.mockImplementation(() => Promise.resolve(INDEX));
    consoleError.mockRestore();
  });
});

describe("HomeSearch tracking", () => {
  it("counts a shown answer as site search in Home Search", async () => {
    const w = await mountSearch();
    await type(w, "krömel");
    await vi.advanceTimersByTimeAsync(10_000);
    expect(setMatomoSearch).toHaveBeenCalledWith("krömel", "Home Search", expect.any(Number));
  });

  it("tracks a clicked hit with its 1-based position", async () => {
    const w = await mountSearch();
    await type(w, "krömel");
    const second = options(w)[1]!;
    const slug = second.attributes("href")!.split("/").at(-1);
    await second.trigger("click");
    expect(trackEvent).toHaveBeenCalledWith("Search", "Result clicked", slug, 2);
  });

  it("tracks a hit opened with Enter", async () => {
    const w = await mountSearch();
    await type(w, "krömel");
    await input(w).trigger("keydown", { key: "ArrowDown" });
    await input(w).trigger("keydown", { key: "Enter" });
    expect(navigate).toHaveBeenCalled();
    expect(trackEvent).toHaveBeenCalledWith("Search", "Result clicked", expect.any(String), 1);
  });

  it("counts a search that was read before the field was cleared, not one gone at once", async () => {
    const w = await mountSearch();
    await type(w, "schnuppel");
    await vi.advanceTimersByTimeAsync(1000);
    await type(w, "");
    expect(setMatomoSearch).toHaveBeenCalledExactlyOnceWith("schnuppel", "Home Search", 1);
    await type(w, "zappel");
    await type(w, "");
    await vi.advanceTimersByTimeAsync(10_000);
    expect(setMatomoSearch).toHaveBeenCalledOnce();
  });
});
