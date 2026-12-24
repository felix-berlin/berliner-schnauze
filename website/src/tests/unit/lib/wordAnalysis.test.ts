import type { WordPageModel } from "@services/payload/wordPage.ts";

import { formKlangRows, numbers } from "@lib/wordAnalysis.ts";
import { describe, expect, it } from "vitest";

// Invented data only.
const model = (over: Partial<WordPageModel> = {}, word: Record<string, unknown> = {}) =>
  ({
    grammar: {},
    rhymes: [],
    syllables: ["Test", "wort"],
    word: {
      article: "das",
      berlinerisch: "Testwort",
      derived: { nlpTags: [] },
      wordTypes: [{ id: 1, name: "Substantiv" }],
      ...word,
    },
    ...over,
  }) as unknown as WordPageModel;

describe("formKlangRows", () => {
  it("is empty without diminutive, stress and rhymes, so the section drops", () => {
    expect(formKlangRows(model())).toEqual([]);
  });

  it("builds Verkleinerung, Betonung and Reimt sich auf in this order", () => {
    const rows = formKlangRows(
      model({
        grammar: { diminutive: { label: "Testwörtchen", url: "/wort/testwoertchen" } },
        rhymes: [{ label: "Reimwort", url: "/wort/reimwort" }],
        stress: "erste Silbe",
      }),
    );
    expect(rows.map((r) => r.label)).toEqual(["Verkleinerung", "Betonung", "Reimt sich auf"]);
    expect(rows[0]?.links).toEqual([{ label: "Testwörtchen", url: "/wort/testwoertchen" }]);
    expect(rows[1]).toMatchObject({ text: "erste Silbe" });
    expect(rows[2]?.links).toEqual([{ label: "Reimwort", url: "/wort/reimwort" }]);
  });

  it("never shows Wortart, Genus, Plural, Silben or Lautschrift (they stand in the head)", () => {
    const rows = formKlangRows(
      model({ grammar: { plural: "die Testwörter" }, stress: "erste Silbe" }, { ipa: "[tɛst]" }),
    );
    const labels = rows.map((r) => r.label);
    for (const label of ["Wortart", "Genus", "Plural", "Silben", "Lautschrift"])
      expect(labels).not.toContain(label);
    expect(labels).toEqual(["Betonung"]);
  });
});

describe("numbers", () => {
  it("makes one column per letter, 1 dot = 2 %, at least one, vowels marked", () => {
    const { columns } = numbers(model({ syllables: ["a", "e"] }, { berlinerisch: "Ae" }));
    expect(columns.map((c) => [c.ch, c.dots, c.vowel])).toEqual([
      ["A", 3, true], // 6.51 %
      ["e", 9, true], // 17.4 %
    ]);
  });

  it("gives the four figures", () => {
    const { figures } = numbers(
      model({ syllables: ["Test", "wort"] }, { berlinerisch: "Testwort" }),
    );
    expect(figures).toEqual([
      { label: "Buchstaben", value: 8 },
      { label: "Silben", value: 2 },
      { label: "Vokale", value: 2 },
      { label: "Konsonanten", value: 6 },
    ]);
  });
});
