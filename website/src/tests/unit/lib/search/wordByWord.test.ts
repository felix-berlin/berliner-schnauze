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

  it("takes no word from a described person, and leaves out an unknown article", async () => {
    const list = [
      make("Hinkebeen", ["einer, der hinkt"]),
      make("Hirnie", ["Blödkopf, Mensch, der Unsinn im Kopf hat"]),
      make("Keule", ["Schwester, der eigene Bruder"]),
      make("det", ["das"]),
    ];
    const find = async (q: string) =>
      (await wordByWord(list, q)).map(({ hits, term }) => [term].concat(hits.map((e) => e.slug)));
    expect(await find("ein Mensch")).toEqual([]);
    expect(await find("ein Blödkopf")).toEqual([["blödkopf", "hirnie"]]);
    expect(await find("das xx Schwester")).toEqual([
      ["das", "det"],
      ["xx"],
      ["schwester", "keule"],
    ]);
    expect(await find("das xx")).toEqual([]);
  });

  it("lists Berlin words before meanings, stems headwords, but never an article", async () => {
    const list = [
      make("Bude", ["Bolle"]),
      make("Bolle", ["Zwiebel"]),
      make("kleen", ["winzig"]),
      make("ein", ["hinein"]),
    ];
    const find = async (q: string) =>
      (await wordByWord(list, q)).map(({ hits, term }) => [term].concat(hits.map((e) => e.slug)));
    expect(await find("xx bolle")).toEqual([["xx"], ["bolle", "bolle", "bude"]]);
    expect(await find("xx kleene")).toEqual([["xx"], ["kleene", "kleen"]]);
    expect(await find("eine bolle")).toEqual([["bolle", "bolle", "bude"]]);
  });

  it("takes no meaning from the first of two adjectives, but from a list", async () => {
    const list = [
      make("Larmstange", ["große, zänkische Frau"]),
      make("kieken", ["schauen, gucken"]),
      make("jroß", ["große"]),
    ];
    const find = async (q: string) =>
      (await wordByWord(list, q)).map(({ hits, term }) => [term].concat(hits.map((e) => e.slug)));
    expect(await find("große schauen")).toEqual([
      ["große", "jroß"],
      ["schauen", "kieken"],
    ]);
  });

  it("skips a meaning that only holds in a phrase, but not one marked as an idiom", async () => {
    const list = [
      make("Boom", ["Baum (Redewendung)"]),
      make("umme", ["gratis (in der Wendung »für umme«)"]),
    ];
    const found = await wordByWord(list, "baum gratis");
    expect(found.map(({ hits }) => hits.map((e) => e.slug))).toEqual([["boom"], []]);
  });

  it("builds the lookup again after a failure", async () => {
    const broken = make("Kastn", ["Kasten"]);
    const { translations } = broken.wordProperties;
    const list = [broken];
    (broken.wordProperties as { translations?: string[] }).translations = undefined;
    await expect(wordByWord(list, "xx Kasten")).rejects.toThrow("undefined");
    broken.wordProperties.translations = translations;
    expect((await wordByWord(list, "xx Kasten"))[1]!.hits).toEqual(list);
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

  it("goes word by word when an entry only sounds alike, and drops that entry", async () => {
    const q = "feucht schnabbeln";
    const alike = entry("Fechtschnabbeln", {
      form: { length: 15, soundex: soundex(q), syllables: 4 },
    });
    const list = [...entries, alike];
    const r = await runSearch(
      await buildWordDb(list),
      list,
      { ...EMPTY_STATE, q },
      { trendRanks: new Map() },
    );
    expect(r).toMatchObject({ rows: [], total: 0, unfiltered: 0 });
    expect(r.sentence).toHaveLength(2);
  });

  it("tries again without the articles before it goes word by word", async () => {
    const list = [...entries, make("Dusselbert", ["dummer Mensch"]), make("Wat", ["der Mensch"])];
    const find = async (q: string) => {
      const r = await runSearch(
        await buildWordDb(list),
        list,
        { ...EMPTY_STATE, q },
        { trendRanks: new Map() },
      );
      const words = r.rows.flatMap((x) => (x.kind === "hit" ? [x.hit.entry.slug] : []));
      return { q: r.q, sentence: r.sentence, words };
    };
    expect(await find("ein dummer Mensch")).toEqual({
      q: "dummer mensch",
      sentence: [],
      words: ["dusselbert"],
    });
    expect((await find("een dummer Mensch")).q).toBe("dummer mensch");
    // An article that belongs to the entry still counts.
    expect(await find("der Mensch")).toEqual({ q: "der Mensch", sentence: [], words: ["wat"] });
  });

  it("ignores entries that only sound like the sentence, with or without its article", async () => {
    const alike = (word: string, q: string) =>
      entry(word, { form: { length: 6, soundex: soundex(q), syllables: 2 } });
    const list = [...entries, alike("Quirlo", "feucht schnabbeln"), alike("Quarlo", "kasten xx")];
    const ask = async (q: string) =>
      runSearch(await buildWordDb(list), list, { ...EMPTY_STATE, q }, { trendRanks: new Map() });
    const plain = await ask("feucht schnabbeln");
    expect(plain.sentence).toHaveLength(2);
    expect(plain.suggestions).toEqual([]);
    const article = await ask("der Kasten xx");
    expect(article.sentence.map(({ term }) => term)).toEqual(["kasten", "xx"]);
    expect(article.total).toBe(0);
  });

  it("suggests for a misspelled word behind an article as for the word alone", async () => {
    const list = [entry("Schrippenbeutel")];
    const ask = async (q: string) =>
      runSearch(await buildWordDb(list), list, { ...EMPTY_STATE, q }, { trendRanks: new Map() });
    expect((await ask("die Schripenbeutel")).suggestions).toEqual(list);
  });

  it("does not when an entry holds it", async () => {
    const r = await run("zuppel uffmachen");
    expect(r.total).toBe(1);
    expect(r.sentence).toEqual([]);
  });
});
