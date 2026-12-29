import type { SearchEntry } from "@lib/search/types";

import { runSearch } from "@lib/search/run";
import { EMPTY_STATE } from "@lib/search/state";
import { wordByWord } from "@lib/search/wordByWord";
import { buildWordDb } from "@services/wordSearchDb";
import { describe, expect, it } from "vitest";

import { entry } from "../../components/search/fixtures";

const make = (word: string, translations: string[], alternativeWords: string[] = []): SearchEntry =>
  entry(word, {
    wordProperties: { ...entry(word).wordProperties, alternativeWords, translations },
  });

/** Invented words. */
const entries = [
  make("Zuppel", ["der Kasten"], ["Zuppe"]),
  make("Kastn", ["Kasten"]),
  make("Wumpe", ["Kasten, Truhe"]),
  make("Trödelkram", ["Kasten"]),
  make("glumpig", ["feucht (ugs.)"]),
  make("umme", ["kostenlos (in der Wendung »für umme, gratis«)"]),
  make("Zuppel uffmachen", ["loslegen"]),
  make("schnabbeln", ["schwatzen"]),
];

const lookup = async (q: string) =>
  (await wordByWord(entries, q)).map(({ hits, term }) =>
    [term].concat(hits.map((e) => e.wordProperties.berlinerisch)),
  );

describe("wordByWord", () => {
  it("translates Berlinerisch by headword and alternative spelling, and keeps unknown words", async () => {
    expect(await lookup("Zuppe is glumpig")).toEqual([
      ["zuppe", "Zuppel"],
      ["is"],
      ["glumpig", "glumpig"],
    ]);
  });

  it("translates Hochdeutsch, the most similar words first and three at most", async () => {
    expect(await lookup("feucht Kasten")).toEqual([
      ["feucht", "glumpig"],
      ["kasten", "Kastn", "Zuppel", "Wumpe"],
    ]);
  });

  it("finds each word of a list of meanings and inflected forms", async () => {
    expect(await lookup("Truhen schwatzt")).toEqual([
      ["truhen", "Wumpe"],
      ["schwatzt", "schnabbeln"],
    ]);
  });

  it("leaves out meanings that only hold in a phrase", async () => {
    expect(await lookup("kostenlos gratis")).toEqual([]);
  });

  it("looks up nothing for a single word, and each word of a sentence once", async () => {
    expect(await lookup("Kasten")).toEqual([]);
    expect(await lookup("umme umme Umme xx")).toEqual([["umme", "umme"], ["xx"]]);
  });
});

describe("runSearch with a sentence", async () => {
  const db = await buildWordDb(entries);
  const run = (q: string) =>
    runSearch(db, entries, { ...EMPTY_STATE, q }, { trendRanks: new Map() });

  it("goes word by word when no entry holds the sentence", async () => {
    const r = await run("feucht schnabbeln");
    expect(r.total).toBe(0);
    expect(r.sentence.map(({ term }) => term)).toEqual(["feucht", "schnabbeln"]);
  });

  it("does not when an entry holds it", async () => {
    const r = await run("zuppel uffmachen");
    expect(r.total).toBe(1);
    expect(r.sentence).toEqual([]);
  });
});
