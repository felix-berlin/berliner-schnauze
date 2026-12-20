import {
  byViews,
  compareWords,
  fold,
  groupByLetter,
  highlightParts,
  isIndexable,
  themaRobots,
  letterOf,
  matchesPills,
  matchesQuery,
  normalizeQuery,
  overlaps,
  pickEinstieg,
  pillsOf,
} from "@lib/themen.ts";
import { describe, expect, it } from "vitest";

const entry = (word: string, meanings: string[] = []) => ({ meanings, slug: word, word });

describe("sorting and letters", () => {
  it("files umlauts under their base letter, ignoring case", () => {
    expect(letterOf("Ärmel")).toBe("A");
    expect(letterOf("öde")).toBe("O");
    expect(letterOf("Übermut")).toBe("U");
    expect(letterOf("aasen")).toBe("A");
  });

  it("skips leading punctuation, puts digits and other starts under #", () => {
    expect(letterOf("’n Appel")).toBe("N");
    expect(letterOf("„Keule“")).toBe("K");
    expect(letterOf("08/15")).toBe("#");
    expect(letterOf("")).toBe("#");
  });

  it("sorts German, umlauts like their base letter, case ignored", () => {
    const words = ["Bulette", "äppeln", "Aas", "achso", "Zappe", "Ärger"];
    expect([...words].sort(compareWords)).toEqual([
      "Aas",
      "achso",
      "äppeln",
      "Ärger",
      "Bulette",
      "Zappe",
    ]);
  });

  it("groups sorted entries by letter, A–Z first and # last, only letters with words", () => {
    const groups = groupByLetter([
      entry("Zappe"),
      entry("08/15"),
      entry("Ärger"),
      entry("aasen"),
      entry("Bulette"),
    ]);
    expect(groups.map((g) => g.letter)).toEqual(["A", "B", "Z", "#"]);
    expect(groups[0]!.entries.map((e) => e.word)).toEqual(["aasen", "Ärger"]);
  });
});

describe("search", () => {
  it("folds case and accents without changing the length", () => {
    expect(fold("Dämel Straße")).toBe("damel straße");
    expect(fold("Dämel Straße")).toHaveLength("Dämel Straße".length);
  });

  it("starts at two characters", () => {
    expect(normalizeQuery(" d ")).toBe("");
    expect(normalizeQuery("Dü")).toBe("du");
  });

  it("finds the query in the word or any meaning, ä = a, case ignored", () => {
    const daemlack = entry("Dämlack", ["einfältiger Mensch"]);
    expect(matchesQuery(daemlack, normalizeQuery("daem"))).toBe(false);
    expect(matchesQuery(daemlack, normalizeQuery("däm"))).toBe(true);
    expect(matchesQuery(daemlack, normalizeQuery("DAML"))).toBe(true);
    expect(matchesQuery(daemlack, normalizeQuery("einfaltig"))).toBe(true);
    expect(matchesQuery(entry("Armleuchter", ["dummer Mensch"]), normalizeQuery("dumm"))).toBe(
      true,
    );
    expect(matchesQuery(entry("Aas"), normalizeQuery("dumm"))).toBe(false);
  });

  it("treats a decomposed umlaut (A + U+0308) like the precomposed one", () => {
    const decomposed = "A\u0308pfel";
    expect(matchesQuery(entry(decomposed), normalizeQuery("apfel"))).toBe(true);
    expect(matchesQuery(entry("Äpfel"), normalizeQuery(decomposed))).toBe(true);
    expect(highlightParts(decomposed, "apf")).toEqual([
      { mark: true, text: "Äpf" },
      { mark: false, text: "el" },
    ]);
  });

  it("matches everything without a query", () => {
    expect(matchesQuery(entry("Aas"), "")).toBe(true);
  });

  it("marks every match in the original text, umlauts included", () => {
    expect(highlightParts("Dummkopf, dumm", "dumm")).toEqual([
      { mark: true, text: "Dumm" },
      { mark: false, text: "kopf, " },
      { mark: true, text: "dumm" },
    ]);
    expect(highlightParts("Dämel", "dam")).toEqual([
      { mark: true, text: "Däm" },
      { mark: false, text: "el" },
    ]);
    expect(highlightParts("Aas", "")).toEqual([{ mark: false, text: "Aas" }]);
  });
});

describe("overlaps and pills", () => {
  const t = (id: number, name: string) => ({ id, name, slug: name.toLowerCase() });
  const SCHIMPF = t(1, "Schimpf");
  const words = [
    ...Array.from({ length: 6 }, (_, i) => ({ id: i, themen: [SCHIMPF, t(2, "Koerper")] })),
    ...Array.from({ length: 5 }, (_, i) => ({ id: 10 + i, themen: [SCHIMPF, t(3, "Geld")] })),
    ...Array.from({ length: 4 }, (_, i) => ({ id: 20 + i, themen: [SCHIMPF, t(4, "Essen")] })),
    { id: 30, themen: [SCHIMPF] },
  ];

  it("counts the shared words per other Thema, most first", () => {
    const all = overlaps(1, words, (w) => w.themen);
    expect(all.map((o) => [o.name, o.shared.length])).toEqual([
      ["Koerper", 6],
      ["Geld", 5],
      ["Essen", 4],
    ]);
  });

  it("makes pills of the largest overlaps with at least 5 shared words, at most 5", () => {
    expect(pillsOf(overlaps(1, words, (w) => w.themen)).map((o) => o.slug)).toEqual([
      "koerper",
      "geld",
    ]);
    const many = Array.from({ length: 7 }, (_, n) =>
      Array.from({ length: 5 + n }, (_, i) => ({
        id: n * 100 + i,
        themen: [SCHIMPF, t(10 + n, `T${n}`)],
      })),
    ).flat();
    expect(pillsOf(overlaps(1, many, (w) => w.themen))).toHaveLength(5);
  });

  it("filters by the picked pills with OR, everything without a pick", () => {
    expect(matchesPills(["koerper"], [])).toBe(true);
    expect(matchesPills(["koerper"], ["geld", "koerper"])).toBe(true);
    expect(matchesPills(["essen"], ["geld", "koerper"])).toBe(false);
    expect(matchesPills([], ["geld"])).toBe(false);
  });
});

describe("Zum Einstieg and views", () => {
  const w = (id: number, word: string, example?: string) => ({
    id,
    word,
    ...(example && { example }),
  });

  it("orders by views, then German order", () => {
    const views = new Map([[2, 10]]);
    expect(
      byViews([w(1, "Bulette"), w(3, "Aas"), w(2, "Zappe")], views).map((x) => x.word),
    ).toEqual(["Zappe", "Aas", "Bulette"]);
  });

  it("takes up to 8 words with an example, most viewed first", () => {
    const words = Array.from({ length: 12 }, (_, i) =>
      w(i, `W${i}`, i % 6 === 5 ? undefined : "Bsp."),
    );
    const views = new Map(words.map((x) => [x.id, x.id]));
    const picked = pickEinstieg(words, views);
    expect(picked).toHaveLength(8);
    expect(picked[0]!.id).toBe(10);
    expect(picked.every((x) => x.example)).toBe(true);
  });

  it("drops the block below 4 words with an example", () => {
    const words = [w(1, "A", "x"), w(2, "B", "x"), w(3, "C", "x"), w(4, "D")];
    expect(pickEinstieg(words, new Map())).toEqual([]);
  });

  it("indexes a Thema from 20 words on, unless the CMS says noindex", () => {
    expect(isIndexable(19)).toBe(false);
    expect(isIndexable(20)).toBe(true);
    expect(isIndexable(20, true)).toBe(false);
  });

  it("builds the robots value from the count and the CMS flags", () => {
    expect(themaRobots(20)).toBeUndefined();
    expect(themaRobots(20, { nofollow: true })).toBe("nofollow");
    expect(themaRobots(19)).toBe("noindex, follow");
    expect(themaRobots(19, { nofollow: true })).toBe("noindex, nofollow");
    expect(themaRobots(40, { noindex: true })).toBe("noindex, follow");
  });
});
