// The suggest-word form (`/wort-vorschlagen` and the modal) and POST /api/suggest-word.
import * as z from "zod/mini";

import { sourcesField } from "./sources";
import * as limits from "./submissionLimits";
import "./zodSetup";

/** The word types of the toggle; the API route maps a key to the `word-types` entry by its German name. */
export const WORD_TYPES = [
  { key: "noun", label: "Substantiv" },
  { key: "verb", label: "Verb" },
  { key: "adjective", label: "Adjektiv" },
  { key: "adverb", label: "Adverb" },
  { key: "other", label: "Andere" },
] as const;

export const MESSAGES = {
  email: "Die E-Mail-Adresse sieht nicht vollständig aus.",
  meaning: "Schreib kurz, was das Wort auf Hochdeutsch bedeutet.",
  word: "Gib das Berliner Wort ein.",
} as const;

/** Required text: empty and one-letter answers get their own message. */
const required = (missing: string, tooShort: string, max: number) =>
  z
    .string()
    .check(
      z.trim(),
      z.minLength(1, missing),
      z.minLength(2, tooShort),
      z.maxLength(max, limits.TOO_LONG),
    );

/** Optional text: empty is fine, a single letter is not. */
const optional = (tooShort: string, max: number) =>
  z.string().check(
    z.trim(),
    z.maxLength(max, limits.TOO_LONG),
    z.refine((v) => v.length !== 1, tooShort),
  );

const text = (max: number) => z.string().check(z.trim(), z.maxLength(max, limits.TOO_LONG));

/** A list of single-line rows: blank rows are dropped, rows and length are limited. */
const rows = (count: number, rowLimit: number) =>
  z._default(
    z.pipe(
      z.array(text(rowLimit)).check(z.maxLength(count, limits.TOO_LONG)),
      z.transform((list: string[]) => list.filter(Boolean)),
    ),
    [],
  );

export const emailField = z.union(
  [
    z.literal(""),
    // z.email rejects whitespace, so a CR/LF can never reach a mail header.
    z.email(MESSAGES.email).check(z.maxLength(limits.SUGGESTER_MAIL_MAX)),
  ],
  MESSAGES.email,
);

/** The browser validates with it for the messages, the server again for safety. */
export const suggestWordSchema = z.object({
  additionalExamples: rows(limits.ADDITIONAL_EXAMPLES_MAX, limits.ADDITIONAL_EXAMPLE_MAX),
  additionalMeanings: rows(limits.ADDITIONAL_MEANINGS_MAX, limits.ADDITIONAL_MEANING_MAX),
  alternativeSpellings: rows(limits.ALTERNATIVE_SPELLINGS_MAX, limits.ALTERNATIVE_SPELLING_MAX),
  article: z._default(z.union([z.literal(""), z.enum(limits.SUGGESTED_ARTICLES)]), ""),
  berlinerWord: required(MESSAGES.word, "Das Wort ist zu kurz.", limits.BERLINER_WORD_MAX),
  example: optional("Der Beispielsatz ist zu kurz.", limits.SUGGESTED_EXAMPLE_MAX),
  origin: z._default(text(limits.ORIGIN_MAX), ""),
  plural: z._default(text(limits.PLURAL_MAX), ""),
  // TODO(vorschlag): SPEC D2 allows 5 sources, the shared `sourcesField` (SOURCES_MAX, submission limits) stops at 3. Raising it touches the contribute form and the CMS too: decide, then change the limit once.
  sources: sourcesField,
  themen: z._default(
    z
      .array(z.string().check(z.maxLength(limits.WORD_SLUG_MAX)))
      .check(z.maxLength(30, limits.TOO_LONG)),
    [],
  ),
  translation: required(MESSAGES.meaning, "Die Bedeutung ist zu kurz.", limits.TRANSLATION_MAX),
  userMail: emailField,
  userName: optional("Der Name ist zu kurz.", limits.SUGGESTER_NAME_MAX),
  wordType: z._default(z.union([z.literal(""), z.enum(WORD_TYPES.map((t) => t.key))]), ""),
});
