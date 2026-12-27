import type { WordRef } from "@utils/wordHelper.ts";

import {
  alphabeticNeighbors,
  capitalizeFirstLetter,
  countLetters,
  similarSoundingWords,
  similarWords,
} from "@utils/wordHelper";
import * as natural from "natural";
import { getWordType, translateNlpTags } from "payload-app/word-derived";
import { describe, expect, it } from "vitest";

function makeWord(id: number, berlinerisch = "test"): WordRef {
  return { berlinerisch, id, slug: String(id) };
}

// ---------------------------------------------------------------------------

describe("countLetters", () => {
  it("returns zeros for empty string", () => {
    expect(countLetters("")).toEqual({ consonants: 0, vowels: 0 });
  });

  it("counts vowels and consonants correctly", () => {
    expect(countLetters("abc")).toEqual({ consonants: 2, vowels: 1 });
  });

  it("counts umlauts as vowels", () => {
    expect(countLetters("äöü")).toEqual({ consonants: 0, vowels: 3 });
  });

  it("counts ß as consonant", () => {
    expect(countLetters("ß")).toEqual({ consonants: 1, vowels: 0 });
  });

  it("ignores digits, spaces and punctuation", () => {
    expect(countLetters("a 1")).toEqual({ consonants: 0, vowels: 1 });
    expect(countLetters("Hello, World!")).toEqual({ consonants: 7, vowels: 3 });
  });
});

// ---------------------------------------------------------------------------

describe("getWordType", () => {
  it("returns the nlp tags of a word", () => {
    expect(getWordType("Haus")).toEqual([{ haus: ["Noun", "NeuterNoun"] }]);
  });
});

// ---------------------------------------------------------------------------

describe("translateNlpTags", () => {
  it("returns empty array for empty input", () => {
    expect(translateNlpTags([])).toEqual([]);
  });

  it("translates known tags to German", () => {
    expect(
      translateNlpTags([
        { word1: ["Noun", "Singular"] },
        { word2: ["Verb", "Plural"] },
        { word3: ["Adjective", "ProperNoun"] },
      ]),
    ).toEqual([
      { word1: ["Nomen", "Einzahl"] },
      { word2: ["Verb", "Mehrzahl"] },
      { word3: ["Adjektiv", "Eigenname"] },
    ]);
  });

  it("passes unknown tags through as-is rather than returning undefined", () => {
    const result = translateNlpTags([{ Bierpinsel: ["UnknownTag"] }]);
    expect(result[0]?.Bierpinsel).toContain("UnknownTag");
  });

  it("handles multiple words", () => {
    const result = translateNlpTags([{ Bierpinsel: ["Noun"] }, { Maler: ["Verb"] }]);
    expect(result).toHaveLength(2);
    expect(result[1]?.Maler).toContain("Verb");
  });
});

// ---------------------------------------------------------------------------

describe("similarWords", () => {
  it("excludes current word from results", () => {
    const current = makeWord(1, "Bier");
    const other = makeWord(2, "Pier");
    const results = similarWords([current, other], current);
    expect(results.every((r) => r.word.id !== 1)).toBe(true);
    expect(results).toHaveLength(1);
  });

  it("returns all remaining words when needsSimilarity is undefined", () => {
    const current = makeWord(1, "Bier");
    const others = [makeWord(2, "Pier"), makeWord(3, "Xylophon")];
    expect(similarWords([current, ...others], current)).toHaveLength(2);
  });

  it("filters by threshold when needsSimilarity is provided", () => {
    const current = makeWord(1, "Bier");
    const close = makeWord(2, "Biere"); // high JW similarity
    const far = makeWord(3, "Xylophon"); // low similarity
    const results = similarWords([current, close, far], current, 0.8);
    expect(results.some((r) => r.word.id === 2)).toBe(true);
    expect(results.some((r) => r.word.id === 3)).toBe(false);
  });

  it("needsSimilarity:0 applies the filter (not treated as undefined)", () => {
    const current = makeWord(1, "Bier");
    const other = makeWord(2, "Pier");
    // threshold 0 → all words with isSimilar >= 0 pass (JW always >= 0)
    const withZero = similarWords([current, other], current, 0);
    const withUndefined = similarWords([current, other], current, undefined);
    expect(withZero).toHaveLength(withUndefined.length);
  });

  it("returns words with their similarity score", () => {
    const results = similarWords(
      [makeWord(1, "word1"), makeWord(2, "word2")],
      makeWord(1, "word1"),
    );
    expect(results[0]?.isSimilar).toBe(natural.JaroWinklerDistance("word2", "word1"));
  });

  it("the pre-filter never drops a word that reaches the threshold", () => {
    const texts = [
      "wa",
      "was",
      "wat",
      "waschen",
      "wachtmeister",
      "a",
      "ab",
      "abc",
      "abcd",
      "abcdefgh",
      // Same letters in another order, umlauts, capitals: the letter masks may share bits but never lose a match.
      "hcawnes",
      "Wäsche",
      "wäsche",
      "Kiez",
      "kieken",
      "",
      // Exactly 0.9: rounding would drop this pair without the tolerance.
      "hdgd",
      "hdgebdh",
    ];
    const words = texts.map((t, i) => makeWord(i, t));
    for (const threshold of [0.81, 0.85, 0.9, 0.95]) {
      for (const current of words) {
        const expected = words
          .filter((w) => w.id !== current.id)
          .filter(
            (w) => natural.JaroWinklerDistance(w.berlinerisch!, current.berlinerisch!) >= threshold,
          );
        expect(similarWords(words, current, threshold).map((r) => r.word)).toEqual(expected);
      }
    }
  });
});

// ---------------------------------------------------------------------------

describe("similarSoundingWords", () => {
  it("excludes current word from results", () => {
    const current = makeWord(1, "Bier");
    const other = makeWord(2, "Pier");
    const results = similarSoundingWords([current, other], current);
    expect(results.every((r) => r.id !== 1)).toBe(true);
  });

  it("returns phonetically similar words", () => {
    const current = makeWord(1, "Smith");
    const similar = makeWord(2, "Smyth");
    const results = similarSoundingWords([current, similar, makeWord(3, "Pier")], current);
    expect(results.map((r) => r.id)).toEqual([2]);
  });

  it("returns no matches when berlinerisch is missing", () => {
    const current = makeWord(1, "");
    const other = makeWord(2, "Pier");
    expect(similarSoundingWords([current, other], current)).toEqual([]);
  });
});

describe("capitalizeFirstLetter", () => {
  it("capitalizes the first letter of a lowercase word", () => {
    expect(capitalizeFirstLetter("berliner")).toBe("Berliner");
  });

  it("leaves already-capitalized words unchanged", () => {
    expect(capitalizeFirstLetter("Schnauze")).toBe("Schnauze");
  });

  it("handles single character", () => {
    expect(capitalizeFirstLetter("a")).toBe("A");
  });

  it("handles empty string", () => {
    expect(capitalizeFirstLetter("")).toBe("");
  });
});

// ---------------------------------------------------------------------------

describe("alphabeticNeighbors", () => {
  const words = [
    makeWord(1, "Apfel"),
    makeWord(2, "Birne"),
    makeWord(3, "Daten"),
    makeWord(4, "Eier"),
    makeWord(5, "Feige"),
  ];

  it("returns correct before and after neighbors", () => {
    const result = alphabeticNeighbors(words, makeWord(3, "Daten"), 2);
    expect(result.before.map((w) => w.id)).toEqual([2, 1]);
    expect(result.after.map((w) => w.id)).toEqual([4, 5]);
  });

  it("returns empty arrays when currentWord id is not in allWords", () => {
    const result = alphabeticNeighbors(words, makeWord(99, "Nope"), 2);
    expect(result).toEqual({ after: [], before: [] });
  });

  it("limits neighbors to n", () => {
    const result = alphabeticNeighbors(words, makeWord(3, "Daten"), 1);
    expect(result.before).toHaveLength(1);
    expect(result.after).toHaveLength(1);
  });

  it("handles word at start — no before neighbors", () => {
    const result = alphabeticNeighbors(words, makeWord(1, "Apfel"), 3);
    expect(result.before).toEqual([]);
    expect(result.after.map((w) => w.id)).toEqual([2, 3, 4]);
  });

  it("handles word at end — no after neighbors", () => {
    const result = alphabeticNeighbors(words, makeWord(5, "Feige"), 3);
    expect(result.after).toEqual([]);
    expect(result.before.map((w) => w.id)).toEqual([4, 3, 2]);
  });

  it("sorts umlauts correctly under German locale (ä after a, before b)", () => {
    const umlautWords = [makeWord(1, "Affe"), makeWord(2, "Äpfel"), makeWord(3, "Birne")];
    const { before, after } = alphabeticNeighbors(umlautWords, umlautWords[1]!, 2);
    expect(before.map((w) => w.berlinerisch)).toEqual(["Affe"]);
    expect(after.map((w) => w.berlinerisch)).toEqual(["Birne"]);
  });
});
