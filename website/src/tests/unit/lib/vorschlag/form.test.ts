import { newSourceRow } from "@lib/sources.ts";
import {
  emptyForm,
  fromPayload,
  findExact,
  MESSAGES,
  normalizeWord,
  summaryTitle,
  toPayload,
  validate,
} from "@lib/vorschlag/form.ts";
import { ALTERNATIVE_SPELLING_MAX, ALTERNATIVE_SPELLINGS_MAX } from "bs-shared/submissionLimits";
import { describe, expect, it } from "vitest";

const profile = { email: "", name: "" };
const filled = () => ({ ...emptyForm(), meaning: "Beispielbedeutung", word: "Beispielwort" });

describe("validate", () => {
  it("asks for word and meaning, nothing else", () => {
    expect(validate(emptyForm(), profile)).toEqual({
      meaning: MESSAGES.meaning,
      word: MESSAGES.word,
    });
    expect(validate(filled(), profile)).toEqual({});
  });

  it("treats blanks as missing", () => {
    expect(validate({ ...filled(), word: "   " }, profile)).toEqual({ word: MESSAGES.word });
  });

  it("applies the server's lengths to word, meaning, example and name", () => {
    const short = { ...filled(), example: "x", meaning: "y", word: "z" };
    expect(validate(short, { ...profile, name: "A" })).toEqual({
      example: "Der Beispielsatz ist zu kurz.",
      meaning: "Die Bedeutung ist zu kurz.",
      name: "Der Name ist zu kurz.",
      word: "Das Wort ist zu kurz.",
    });
  });

  it("checks the e-mail only when one is given", () => {
    expect(validate(filled(), { ...profile, email: "kein-at" }).email).toBe(MESSAGES.email);
    expect(validate(filled(), { ...profile, email: "a@example.org" }).email).toBeUndefined();
  });

  // The server is the strict one: an address it refuses must already be marked in the form.
  it.each(["müller@web.de", "a,b@x.de", "a@x"])("refuses the e-mail %s", (email) => {
    expect(validate(filled(), { ...profile, email }).email).toBe(MESSAGES.email);
  });

  it("refuses a link that is not http(s), but not a source with text only", () => {
    const row = (text: string, url: string) => ({ id: 1, text, url });
    expect(
      validate({ ...filled(), sources: [row("", "ftp://x.example")] }, profile).sources,
    ).toMatch(/http/);
    expect(validate({ ...filled(), sources: [row("Buch", "")] }, profile).sources).toBeUndefined();
  });
});

describe("summaryTitle", () => {
  it("counts what is missing", () => {
    const { meaning, word } = MESSAGES;
    expect(summaryTitle({ meaning, word })).toBe("Zwei Angaben fehlen noch.");
    expect(summaryTitle({ word })).toBe("Eine Angabe fehlt noch.");
  });
  it("counts what is wrong when nothing is missing", () => {
    expect(summaryTitle({ email: "x" })).toBe("Eine Angabe stimmt noch nicht.");
    expect(summaryTitle({ example: "x", name: "y", word: "Das Wort ist zu kurz." })).toBe(
      "Drei Angaben stimmen noch nicht.",
    );
  });
});

describe("toPayload", () => {
  it("drops blank rows, splits spellings and keeps article and plural only for nouns", () => {
    const form = {
      ...filled(),
      article: "die",
      examples: ["", " Satz "],
      meanings: ["Zweite", ""],
      plural: "Wörter",
      spellings: "a, ,b ",
      wordType: "verb",
    };
    const payload = toPayload(form, profile);
    expect(payload.alternativeSpellings).toEqual(["a", "b"]);
    expect(payload.additionalExamples).toEqual(["Satz"]);
    expect(payload.additionalMeanings).toEqual(["Zweite"]);
    expect(payload.article).toBe("");
    expect(payload.plural).toBe("");
    expect(toPayload({ ...form, wordType: "noun" }, profile).article).toBe("die");
  });
});

describe("duplicate lookup", () => {
  it("ignores case, umlaut spelling and space", () => {
    expect(normalizeWord("  KÜHL ")).toBe("kuehl");
    expect(normalizeWord("Fuß")).toBe("fuss");
  });
  it("finds only the exact word, from 3 characters", () => {
    const hits = [{ label: "Beispiel" }, { label: "Beispielwort" }];
    expect(findExact("beispiel", hits)).toBe(hits[0]);
    expect(findExact("beispie", hits)).toBeUndefined();
    expect(findExact("ab", [{ label: "ab" }])).toBeUndefined();
  });

  it("keeps the spellings within the limits the server accepts", () => {
    const many = Array.from({ length: 14 }, (_, i) => `Schreibung${i}`).join(", ");
    const { alternativeSpellings } = toPayload(
      { ...emptyForm(), spellings: many },
      { email: "", name: "" },
    );
    expect(alternativeSpellings).toHaveLength(ALTERNATIVE_SPELLINGS_MAX);
    const long = toPayload(
      { ...emptyForm(), spellings: "x".repeat(ALTERNATIVE_SPELLING_MAX + 50) },
      { email: "", name: "" },
    );
    expect(long.alternativeSpellings[0]).toHaveLength(ALTERNATIVE_SPELLING_MAX);
  });

  it("survives the way back through the draft (a refused suggestion is opened again)", () => {
    const form = {
      ...filled(),
      article: "das",
      examples: ["Satz"],
      meanings: ["Zweite"],
      origin: "Herkunft",
      plural: "Dinger",
      sources: [{ ...newSourceRow(), text: "Buch", url: "https://example.org/a" }],
      spellings: "a, b",
      themen: ["essen"],
      wordType: "noun",
    };
    const payload = toPayload(form, profile);
    expect(toPayload(fromPayload(payload), profile)).toEqual(payload);
  });
});
