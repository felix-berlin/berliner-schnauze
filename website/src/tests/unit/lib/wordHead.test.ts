import type { WordPageModel } from "@services/payload/wordPage.ts";

import { eyebrow, grammarLine } from "@lib/wordHead.ts";
import { describe, expect, it } from "vitest";

// Invented data only.
const model = (grammar: Record<string, unknown> = {}, word: Record<string, unknown> = {}) =>
  ({
    grammar,
    word: {
      article: "die",
      berlinerisch: "Testwort",
      berolinismus: true,
      derived: { nlpTags: [] },
      wordTypes: [{ id: 1, name: "Substantiv" }],
      ...word,
    },
  }) as unknown as WordPageModel;

describe("eyebrow", () => {
  it("is empty without a status", () => {
    expect(eyebrow({})).toBeUndefined();
  });

  it("shows only the word of the day when a trend applies too", () => {
    expect(
      eyebrow({ rising: { percent: 40 }, trend: { rank: 2 }, wotd: { date: "2026-01-01" } }),
    ).toEqual({
      detail: "heute",
      href: "/#wort-des-tages",
      label: "Wort des Tages",
      variant: "wotd",
    });
  });

  it("puts the rank of a popular word into the text", () => {
    expect(eyebrow({ rising: { percent: 40 }, trend: { rank: 3 } })).toMatchObject({
      detail: "Platz 3",
      href: "/wort",
      label: "Gerade beliebt",
      variant: "trend",
    });
  });

  it("puts the growth of a rising word into the text", () => {
    expect(eyebrow({ rising: { percent: 40 } })).toMatchObject({
      detail: "+40 %",
      label: "Im Aufwind",
    });
  });
});

describe("grammarLine", () => {
  it("joins word class and genus and adds plural and Berolinismus", () => {
    expect(grammarLine(model({ plural: "Testwörter" }))).toEqual([
      { text: "Substantiv, feminin" },
      { label: "Plural", text: "Testwörter" },
      { text: "Berolinismus" },
    ]);
  });

  it("drops every missing part", () => {
    expect(grammarLine(model({}, { article: null, berolinismus: false, wordTypes: [] }))).toEqual(
      [],
    );
  });

  it("keeps the genus without a word class and the word class without a genus", () => {
    expect(grammarLine(model({}, { berolinismus: false, wordTypes: [] }))).toEqual([
      { text: "feminin" },
    ]);
    expect(grammarLine(model({}, { article: null, berolinismus: false }))).toEqual([
      { text: "Substantiv" },
    ]);
  });
});
