import { translateNlpTags, type WordTags } from "@utils/wordHelper";
import { describe, it, expect } from "vitest";

describe("translateNlpTags", () => {
  it("should translate English tags to German", () => {
    const englishTags: WordTags[] = [
      { word1: ["Noun", "Singular"] },
      { word2: ["Verb", "Plural"] },
      { word3: ["Adjective", "ProperNoun"] },
    ];

    const expectedGermanTags = [
      { word1: ["Nomen", "Einzahl"] },
      { word2: ["Verb", "Mehrzahl"] },
      { word3: ["Adjektiv", "Eigenname"] },
    ];

    expect(translateNlpTags(englishTags)).toEqual(expectedGermanTags);
  });

  it("should leave tags as is if no translation is found", () => {
    const englishTags: WordTags[] = [
      { word1: ["NonExistentTag1"] },
      { word2: ["NonExistentTag2"] },
    ];

    const expectedTags = [{ word1: ["NonExistentTag1"] }, { word2: ["NonExistentTag2"] }];

    expect(translateNlpTags(englishTags)).toEqual(expectedTags);
  });
});
