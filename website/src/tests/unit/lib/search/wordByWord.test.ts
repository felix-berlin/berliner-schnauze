import type { SearchEntry } from "@lib/search/types";

import { runSearch } from "@lib/search/run";
import { EMPTY_STATE } from "@lib/search/state";
import { wordByWord } from "@lib/search/wordByWord";
import { buildWordDb } from "@services/wordSearchDb";
import { soundex } from "bs-shared/soundex";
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
  make("Plumme", ["Bett"]),
  make("murmeln", ["beten"]),
  make("schacherln", ["kaufen"]),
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

  it("takes a word for a verb form only when it is unknown itself", async () => {
    expect(await lookup("Bett kauft")).toEqual([
      ["bett", "Plumme"],
      ["kauft", "schacherln"],
    ]);
  });

  it("leaves out meanings that only hold in a phrase", async () => {
    expect(await lookup("kostenlos gratis")).toEqual([]);
  });

  it("finds a headword with ß typed as ss, and stops after 20 words", async () => {
    const list = [make("Knüß", ["Kasten"])];
    expect((await wordByWord(list, "xx knüss"))[1]!.hits).toEqual(list);
    const many = Array.from({ length: 20 }, (_, i) => `x${String.fromCodePoint(97 + i)}`).join(" ");
    expect(await wordByWord(list, `${many} knüss`)).toEqual([]);
  });

  it("looks up nothing for a single word, and each word of a sentence once", async () => {
    expect(await lookup("Kasten")).toEqual([]);
    expect(await lookup("umme umme Umme xx")).toEqual([["umme", "umme"], ["xx"]]);
  });
});

describe("runSearch with a sentence", async () => {
  const db = await buildWordDb(entries);
  const run = (q: string, sentences = true) =>
    runSearch(db, entries, { ...EMPTY_STATE, q }, { sentences, trendRanks: new Map() });

  it("goes word by word when no entry holds the sentence", async () => {
    const r = await run("feucht schnabbeln");
    expect(r.total).toBe(0);
    expect(r.sentence.map(({ term }) => term)).toEqual(["feucht", "schnabbeln"]);
  });

  it("goes word by word when an entry only sounds alike", async () => {
    const q = "feucht schnabbeln";
    const alike = entry("Fechtschnabbeln", {
      form: { length: 15, soundex: soundex(q), syllables: 4 },
    });
    const list = [...entries, alike];
    const r = await runSearch(
      await buildWordDb(list),
      list,
      { ...EMPTY_STATE, q },
      { sentences: true, trendRanks: new Map() },
    );
    expect(r.rows.flatMap((x) => (x.kind === "hit" ? [x.hit.tier] : []))).toEqual([5]);
    expect(r.sentence).toHaveLength(2);
  });

  it("does not where nobody shows it (quick search)", async () => {
    expect((await run("feucht schnabbeln", false)).sentence).toEqual([]);
  });

  it("does not when an entry holds it", async () => {
    const r = await run("zuppel uffmachen");
    expect(r.total).toBe(1);
    expect(r.sentence).toEqual([]);
  });
});
