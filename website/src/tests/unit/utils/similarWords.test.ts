import { similarWords } from "@utils/wordHelper";
import * as natural from "natural";
import { describe, it, expect } from "vitest";

describe("similarWords", () => {
  const word1 = { berlinerisch: "word1", id: 1, slug: "word1" };
  const word2 = { berlinerisch: "word2", id: 2, slug: "word2" };
  const mockWords = [word1, word2, { berlinerisch: "word3", id: 3, slug: "word3" }];

  it("returns all words without current word", () => {
    const result = similarWords(mockWords, word1);
    expect(result.length).toBe(2);
    expect(result.some((word) => word.word.id === 1)).toBe(false);
  });

  it("returns words with similarity score", () => {
    const result = similarWords(mockWords, word1);
    expect(result[0]?.isSimilar).toBe(
      natural.JaroWinklerDistance(word2.berlinerisch, word1.berlinerisch),
    );
  });

  it("filters words based on similarity if needsSimilarity is provided", () => {
    const result = similarWords(mockWords, word1, 0.8);
    expect(result.every((word) => word.isSimilar >= 0.8)).toBe(true);
  });

  it("length pre-filter never drops a word that reaches the threshold", () => {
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
    ];
    const words = texts.map((t, i) => ({ berlinerisch: t, id: i, slug: t }));
    for (const threshold of [0.81, 0.85, 0.9, 0.95]) {
      for (const current of words) {
        const expected = words
          .filter((w) => w.id !== current.id)
          .filter(
            (w) => natural.JaroWinklerDistance(w.berlinerisch, current.berlinerisch) >= threshold,
          );
        expect(similarWords(words, current, threshold).map((r) => r.word)).toEqual(expected);
      }
    }
  });
});
