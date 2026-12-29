import type { SearchEntry } from "@lib/search/types";

import { didYouMean, runSearch, semanticCandidates } from "@lib/search/run";
import { EMPTY_STATE, type SearchState } from "@lib/search/state";
import { buildWordDb } from "@services/wordSearchDb";
import { describe, expect, it, vi } from "vitest";

import { entry } from "../../components/search/fixtures";

const make = (
  berlinerisch: string,
  translations: string[],
  extra: { alt?: string[]; themen?: string[] } = {},
): SearchEntry => {
  const { wordProperties } = entry(berlinerisch);
  return entry(berlinerisch, {
    themen: extra.themen ?? [],
    wordProperties: { ...wordProperties, alternativeWords: extra.alt ?? [], translations },
  });
};

const entries = [
  make("Zappel", ["Unruhe"], { themen: ["a"] }),
  make("Zappelbude", ["Unruheherd"], { themen: ["b"] }),
  make("Kruke", ["Zappel im Kopf"], { themen: ["a"] }),
  make("Ahle", ["Name"]),
  make("Anke", ["Name"]),
];
const ctx = { trendRanks: new Map<string, number>() };
const st = (o: Partial<SearchState> = {}): SearchState => ({ ...EMPTY_STATE, ...o });
const db = await buildWordDb(entries);

describe("runSearch with alternative spellings", () => {
  it("lists a word that only matches by its alternative spelling as an exact hit", async () => {
    const list = [
      make("Cislaweng", ["Schwung"], { alt: ["Schisslaweng"] }),
      make("Zappel", ["Unruhe"]),
    ];
    const r = await runSearch(await buildWordDb(list), list, st({ q: "schisslaweng" }), ctx);
    const hits = r.rows.flatMap((x) => (x.kind === "hit" ? [x.hit] : []));
    expect(hits.map((h) => [h.entry.wordProperties.berlinerisch, h.tier])).toEqual([
      ["Cislaweng", 0],
    ]);
  });
});

describe("runSearch", () => {
  it("adds letter rows without q", async () => {
    const r = await runSearch(db, entries, st(), ctx);
    const letters = r.rows.filter((x) => x.kind === "letter");
    expect(letters).toEqual([
      { count: 2, kind: "letter", letter: "A" },
      { count: 1, kind: "letter", letter: "K" },
      { count: 2, kind: "letter", letter: "Z" },
    ]);
    expect(r.total).toBe(5);
    expect(r.note).toBeNull();
  });

  it("applies the content and word type filters to the list and the facets", async () => {
    const word = (name: string, pos: string, audioBerlinerisch: boolean) => {
      const { wordProperties } = entry(name);
      return entry(name, {
        berlinerischWordTypes: [pos],
        wordProperties: { ...wordProperties, audioBerlinerisch },
      });
    };
    const words = [
      word("Aal", "verb", true),
      word("Bolle", "verb", true),
      word("Dose", "verb", false),
      word("Eule", "nomen", true),
    ];
    const r = await runSearch(undefined, words, st({ content: ["audio"], pos: ["verb"] }), ctx);
    expect([r.total, r.facets.total]).toEqual([2, 2]);
  });

  it("one letter heading per group, umlaut after its base letter", async () => {
    const words = [
      make("Afrika", ["Kontinent"]),
      make("Äffchen", ["kleiner Affe"]),
      make("Affe", ["Tier"]),
    ];
    const r = await runSearch(await buildWordDb(words), words, st(), ctx);
    expect(
      r.rows.map((x) =>
        x.kind === "letter" ? x.letter : x.kind === "hit" ? x.hit.entry.slug : "",
      ),
    ).toEqual(["A", "affe", "afrika", "Ä", "äffchen"]);
  });

  it("a query without letters lists like no query", async () => {
    for (const q of ["-", "1860"]) {
      const r = await runSearch(db, entries, st({ q }), ctx);
      expect(r.rows.filter((x) => x.kind === "letter")).toHaveLength(3);
      expect(r.rows.find((x) => x.kind === "hit")).toMatchObject({
        hit: { entry: { slug: "ahle" } },
      });
    }
  });

  it("suggests within two edits only, also for a long query", async () => {
    const r = await runSearch(db, entries, st({ q: "Zappelbud", themes: ["zzz"] }), ctx);
    expect(r.suggestions.map((e) => e.slug)).toEqual(["zappelbude"]);
    const long = await runSearch(db, entries, st({ q: "x".repeat(6000), themes: ["zzz"] }), ctx);
    expect(long.suggestions).toEqual([]);
    // The edit distance takes one Math.min per cell: none means no word was compared with the long query.
    const min = vi.spyOn(Math, "min");
    didYouMean(entries, "x".repeat(6000));
    expect(min).not.toHaveBeenCalled();
    didYouMean(entries, "zappelbud");
    expect(min).toHaveBeenCalled();
    min.mockRestore();
  });

  it("treats beste without q as a-z", async () => {
    const r = await runSearch(db, entries, st({ sort: "beste" }), ctx);
    expect(r.rows.filter((x) => x.kind === "letter")).toHaveLength(3);
    expect(r.rows.flatMap((x) => (x.kind === "hit" ? [x.hit.entry.slug] : []))).toEqual([
      "ahle",
      "anke",
      "kruke",
      "zappel",
      "zappelbude",
    ]);
  });

  it("uses dividers only in beste", async () => {
    const beste = await runSearch(db, entries, st({ q: "zappel" }), ctx);
    expect(beste.rows.some((x) => x.kind === "divider")).toBe(true);
    const az = await runSearch(db, entries, st({ q: "zappel", sort: "az" }), ctx);
    expect(az.rows.some((x) => x.kind === "divider")).toBe(false);
    expect(az.rows.some((x) => x.kind === "letter")).toBe(false);
  });

  it("orders hits of one tier by their full-text score", async () => {
    const list = [make("Olle Zuppel Kiste Dings", ["x"]), make("Olle Zuppel", ["x"])];
    const r = await runSearch(await buildWordDb(list), list, st({ q: "zuppel" }), ctx);
    expect(
      r.rows.flatMap((x) => (x.kind === "hit" ? [x.hit.entry.wordProperties.berlinerisch] : [])),
    ).toEqual(["Olle Zuppel", "Olle Zuppel Kiste Dings"]);
  });

  it("tells hits hidden by filters from no hits", async () => {
    const r = await runSearch(db, entries, st({ q: "zappel", themes: ["zzz"] }), ctx);
    expect(r).toMatchObject({ total: 0, unfiltered: 3 });
  });

  it("applies filters to candidates", async () => {
    const r = await runSearch(db, entries, st({ q: "zappel", themes: ["b"] }), ctx);
    expect(r.rows.map((x) => x.kind === "hit" && x.hit.entry.slug)).toEqual(["zappelbude"]);
    expect(r.total).toBe(1);
  });

  it("suggests only on zero hits", async () => {
    const none = await runSearch(db, entries, st({ q: "zapel", themes: ["zzz"] }), ctx);
    expect(none.total).toBe(0);
    expect(none.suggestions.map((e) => e.slug)).toContain("zappel");
    expect(none.suggestions.length).toBeLessThanOrEqual(3);
    const some = await runSearch(db, entries, st({ q: "zappel" }), ctx);
    expect(some.suggestions).toEqual([]);
  });

  it("words the note per hit mix", async () => {
    expect((await runSearch(db, entries, st({ q: "zappel" }), ctx)).note).toBe(
      "erst im Wort, dann in der Bedeutung",
    );
    expect((await runSearch(db, entries, st({ q: "name" }), ctx)).note).toBe(
      "alle in der Bedeutung",
    );
    expect((await runSearch(db, entries, st({ q: "unruhe" }), ctx)).note).toBe(
      "alle in der Bedeutung",
    );
    expect((await runSearch(db, entries, st({ q: "kopf" }), ctx)).note).toBe(
      "Treffer in der Bedeutung, enthalten „kopf“",
    );
    expect((await runSearch(db, entries, st({ q: "ahle" }), ctx)).note).toBeNull();
  });
});

describe("runSearch without a full-text index", () => {
  it("filters when there is no query and refuses one", async () => {
    const { rows, total } = await runSearch(undefined, entries, st({ themes: ["b"] }), ctx);
    expect(total).toBe(1);
    expect(rows.flatMap((r) => (r.kind === "hit" ? [r.hit.entry.slug] : []))).toEqual([
      "zappelbude",
    ]);
    await expect(runSearch(undefined, entries, st({ q: "zappel" }), ctx)).rejects.toThrow(
      "needs the word db",
    );
  });
});

describe("semanticCandidates", () => {
  it("returns filtered candidates up to the limit", async () => {
    const all = await semanticCandidates(db, entries, st({ q: "zappel im kopf" }));
    expect(all.length).toBeGreaterThan(0);
    const filtered = await semanticCandidates(db, entries, st({ q: "zappel", themes: ["b"] }));
    expect(filtered.map((e) => e.slug)).toEqual(["zappelbude"]);
    expect(await semanticCandidates(db, entries, st({ q: "zappel" }), 1)).toHaveLength(1);
  });

  it("weighs earlier words more and forgives a typo only in the first", async () => {
    const list = [make("Olle Zuppel", ["Kasten"]), make("Glump", ["Truhe"])];
    const find = async (q: string) =>
      (await semanticCandidates(await buildWordDb(list), list, st({ q }))).map((e) => e.slug);
    // Alone "Glump" would score higher: its headword is nothing but the word.
    expect(await find("Zuppel Glump")).toEqual(["olle zuppel", "glump"]);
    expect(await find("Kosten")).toEqual(["olle zuppel"]);
    expect(await find("Truhe Kosten")).toEqual(["glump"]);
  });
});
