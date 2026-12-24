import { suggestWordSchema } from "bs-shared/suggestWord";
import { describe, expect, it } from "vitest";
import * as z from "zod/mini";

const valid = {
  berlinerWord: "Kiez",
  example: "",
  translation: "Viertel",
  userMail: "",
  userName: "",
};
const errorsOf = (input: unknown) => {
  const result = suggestWordSchema.safeParse(input);
  return result.success
    ? {}
    : Object.fromEntries(
        Object.entries(z.flattenError(result.error).fieldErrors).map(([k, v]) => [
          k,
          (v as string[] | undefined)?.[0],
        ]),
      );
};

describe("suggestWordSchema", () => {
  it("accepts a word with a translation only", () => {
    expect(suggestWordSchema.safeParse(valid).success).toBe(true);
  });

  it("keeps the form's messages for missing and too short input", () => {
    expect(errorsOf({ ...valid, berlinerWord: "  " }).berlinerWord).toBe(
      "Gib das Berliner Wort ein.",
    );
    expect(errorsOf({ ...valid, berlinerWord: "K" }).berlinerWord).toBe("Das Wort ist zu kurz.");
    expect(errorsOf({ ...valid, translation: "" }).translation).toBe(
      "Schreib kurz, was das Wort auf Hochdeutsch bedeutet.",
    );
    expect(errorsOf({ ...valid, userMail: "nope" }).userMail).toBe(
      "Die E-Mail-Adresse sieht nicht vollständig aus.",
    );
    expect(errorsOf({ ...valid, userName: "A" }).userName).toBe("Der Name ist zu kurz.");
    expect(errorsOf({ ...valid, example: "x" }).example).toBe("Der Beispielsatz ist zu kurz.");
  });

  it('limits the lists of "Mehr zum Wort" to their row counts and drops blank rows', () => {
    const six = Array.from({ length: 6 }, (_, i) => `Bedeutung ${i}`);
    expect(errorsOf({ ...valid, additionalMeanings: six }).additionalMeanings).toBeDefined();
    expect(errorsOf({ ...valid, additionalExamples: six }).additionalExamples).toBeDefined();
    expect(
      suggestWordSchema.parse({ ...valid, additionalMeanings: ["Eins", "  ", ""] })
        .additionalMeanings,
    ).toEqual(["Eins"]);
  });

  it("takes the word type, article and topics, and refuses an unknown article", () => {
    const parsed = suggestWordSchema.parse({
      ...valid,
      article: "die",
      themen: ["essen"],
      wordType: "noun",
    });
    expect(parsed).toMatchObject({ article: "die", themen: ["essen"], wordType: "noun" });
    expect(errorsOf({ ...valid, article: "dit" }).article).toBeDefined();
  });

  it("rejects an email that smuggles a header (CR/LF)", () => {
    expect(
      errorsOf({ ...valid, userMail: "a@b.de\r\nBcc: x@evil.example" }).userMail,
    ).toBeDefined();
    expect(errorsOf({ ...valid, userMail: "a@b.de\nBcc: x@evil.example" }).userMail).toBeDefined();
  });

  it.each([
    ["berlinerWord", 101],
    ["translation", 301],
    ["example", 1001],
    ["userName", 101],
  ])("caps %s at its maximum length", (field, length) => {
    expect(errorsOf({ ...valid, [field]: "a".repeat(length) })[field]).toBeDefined();
    expect(suggestWordSchema.safeParse({ ...valid, [field]: "a".repeat(length - 1) }).success).toBe(
      true,
    );
  });

  it("trims its text", () => {
    expect(suggestWordSchema.parse({ ...valid, berlinerWord: "  Kiez  " }).berlinerWord).toBe(
      "Kiez",
    );
  });

  it("takes up to three sources of text and/or an http(s) link and drops blank halves", () => {
    const result = suggestWordSchema.parse({
      ...valid,
      sources: [
        { text: " Book ", url: "" },
        { text: "", url: " https://example.test/a " },
        { text: "Both", url: "https://example.test/b" },
      ],
    });
    expect(result.sources).toEqual([
      { text: "Book" },
      { url: "https://example.test/a" },
      { text: "Both", url: "https://example.test/b" },
    ]);
  });

  it.each([
    ["an entry with neither text nor link", [{ text: " ", url: "" }]],
    ["a javascript: link", [{ url: "javascript:alert(1)" }]],
    ["a link that is not absolute", [{ text: "Book", url: "example.test" }]],
    ["text over 200", [{ text: "a".repeat(201) }]],
    ["a link over 500", [{ url: `https://example.test/${"a".repeat(500)}` }]],
    ["four sources", Array.from({ length: 4 }, () => ({ text: "Book" }))],
  ])("refuses %s under `sources`", (_, sources) => {
    expect(errorsOf({ ...valid, sources })).toHaveProperty("sources");
  });
});
