import { beforeEach, describe, expect, it, vi } from "vitest";

import type { SearchIndexEntry } from "@/pages/api/search/index.json";

const fetchSearchIndex = vi.fn();
vi.mock("@services/searchIndex.ts", () => ({ fetchSearchIndex }));

// Invented entries: the full shape of an index entry.
const entry = (
  slug: string,
  berlinerisch: string,
  translations: string[],
  alternativeWords: string[] = [],
  wordComponents: string[] = [],
): SearchIndexEntry => ({
  alternatives: [],
  berlinerischWordTypes: [],
  dateTs: 0,
  modifiedTs: 0,
  slug,
  themen: [],
  wordComponents,
  wordGroup: berlinerisch[0]!.toUpperCase(),
  wordProperties: {
    alternativeWords,
    audioBerlinerisch: false,
    audioExamples: false,
    berlinerisch,
    berolinismus: false,
    characterLength: berlinerisch.length,
    consonantsCount: 0,
    multipleMeanings: false,
    syllablesCount: 0,
    translations,
    vowelsCount: 0,
  },
});
const INDEX = [
  entry("kroemel", "Krömelkiste", ["Brotkasten"]),
  entry("schnuppel", "Schnuppel", ["Gebäck"]),
  entry("cislaweng", "Cislaweng", ["Schwung"], ["Schisslaweng"]),
];

// The index is a module-level single-flight: every test loads a fresh module.
const load = async () => {
  vi.resetModules();
  return import("@services/wordSearchDb.ts");
};

beforeEach(() => fetchSearchIndex.mockReset());

describe("getWordDb", () => {
  it("fetches once for concurrent callers and keeps every entry", async () => {
    fetchSearchIndex.mockResolvedValue(INDEX);
    const { getWordDb } = await load();
    const [a, b] = await Promise.all([getWordDb(), getWordDb()]);
    expect(fetchSearchIndex).toHaveBeenCalledTimes(1);
    expect(a).toBe(b);
    expect(a.entries.length).toBe(INDEX.length);
  });

  it("clears the failed attempt so the next call retries", async () => {
    fetchSearchIndex.mockRejectedValueOnce(new Error("offline")).mockResolvedValue(INDEX);
    const { getWordDb } = await load();
    await expect(getWordDb()).rejects.toThrow("offline");
    expect((await getWordDb()).entries.length).toBe(INDEX.length);
    expect(fetchSearchIndex).toHaveBeenCalledTimes(2);
  });
});

const entriesDb = async (entries: SearchIndexEntry[]) => {
  const module = await load();
  const db = await module.buildWordDb(entries);
  return {
    find: (query: string, options?: { typos?: boolean }) =>
      module.searchWords(db, query, options).map((hit) => hit.entry.slug),
  };
};

describe("searchWords", () => {
  it("finds a word by its headword and by its meaning, with the whole entry", async () => {
    fetchSearchIndex.mockResolvedValue(INDEX);
    const { getWordDb, searchWords } = await load();
    const db = await getWordDb();
    expect(searchWords(db, "Krömelkiste")[0]?.entry).toBe(INDEX[0]);
    expect(searchWords(db, "Brotkasten")[0]?.entry).toBe(INDEX[0]);
  });

  it("finds a word by its alternative spelling, also with one typo", async () => {
    const { find } = await entriesDb(INDEX);
    expect(find("Schisslaweng")).toEqual(["cislaweng"]);
    expect(find("Schisslaweg")).toEqual(["cislaweng"]);
    expect(find("Schisslaweg", { typos: false })).toEqual([]);
  });

  it("matches inflected forms, umlauts, accents and a decomposed umlaut", async () => {
    const { find } = await entriesDb([entry("tanzen", "Schwofen", ["Tänze im Café"])]);
    const queries = ["tanz", "TÄNZEN", "cafe", "Café", "Ta\u0308nze"];
    expect(queries.filter((q) => find(q)[0] !== "tanzen")).toEqual([]);
  });

  it("ranks a headword above the same word as a meaning", async () => {
    const list = [entry("meaning", "Zuppel", ["Wumpe"]), entry("word", "Olle Wumpe", ["Kasten"])];
    for (const entries of [list, list.toReversed()])
      expect((await entriesDb(entries)).find("Wumpe")).toEqual(["word", "meaning"]);
  });

  it("finds a compound by its second part", async () => {
    const { find } = await entriesDb([entry("qz", "Quarkzuppel", ["Kasten"], [], ["zuppel"])]);
    expect(find("zuppel")).toEqual(["qz"]);
  });

  it("ranks the start of a word above a typo match", async () => {
    const { find } = await entriesDb([
      entry("rand", "Rand", ["Kante"]),
      entry("band", "Bandbude", ["Werkstatt"]),
      entry("sand", "Sand", ["Boden"]),
    ]);
    expect(find("Band")[0]).toBe("band");
    expect(find("Band")).toHaveLength(3);
  });

  it("lists hits with every search word first and fills a short list with partial ones", async () => {
    const { find } = await entriesDb([
      entry("alt", "Alte", ["alt"]),
      entry("jungfer", "Jungfer", ["Fräulein"]),
      entry("beide", "Schrulle", ["alte Jungfer"]),
    ]);
    expect(find("alte Jungfer")[0]).toBe("beide");
    expect(find("alte Jungfer").toSorted()).toEqual(["alt", "beide", "jungfer"]);
    expect(find("alte alte Jungfer")[0]).toBe("beide"); // a repeated word counts once
  });

  it("leaves partial hits out once enough words match every search word", async () => {
    const full = Array.from({ length: 6 }, (_, i) => entry(`voll${i}`, `Wort${i}`, ["dicke Luft"]));
    const { find } = await entriesDb([entry("luft", "Luft", ["Luft"]), ...full]);
    expect(find("dicke Luft").toSorted()).toEqual(full.map((e) => e.slug));
  });

  it("takes a repeated word once and a single letter as a word start only at the end", async () => {
    const { find } = await entriesDb([
      entry("quark", "Quark", ["Unsinn"]),
      entry("zappel", "Zappel", ["Unruhe"]),
    ]);
    expect(find("quark quark")).toEqual(find("quark"));
    expect(find("q")).toHaveLength(1);
    expect(find("zappel q")).toHaveLength(2);
    expect(find("q zappel")).toHaveLength(1);
  });

  it("finds nothing for a query without letters or digits", async () => {
    const { find } = await entriesDb(INDEX);
    expect(find("-!")).toEqual([]);
  });

  it("copes with an entry from before alternative words existed", async () => {
    const old = entry("olle", "Olle", ["Alte"]);
    delete (old.wordProperties as Partial<typeof old.wordProperties>).alternativeWords;
    expect((await entriesDb([old])).find("olle")).toEqual(["olle"]);
  });
});
