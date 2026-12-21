import { WORD_TYPES } from "@lib/vorschlag/form.ts";
import { sourcesField } from "@utils/submissionSchema.ts";
import {
  ADDITIONAL_EXAMPLE_MAX,
  ADDITIONAL_EXAMPLES_MAX,
  ADDITIONAL_MEANING_MAX,
  ADDITIONAL_MEANINGS_MAX,
  ALTERNATIVE_SPELLING_MAX,
  ALTERNATIVE_SPELLINGS_MAX,
  BERLINER_WORD_MAX,
  ORIGIN_MAX,
  PLURAL_MAX,
  SUGGESTED_ARTICLES,
  SUGGESTED_EXAMPLE_MAX,
  SUGGESTER_MAIL_MAX,
  SUGGESTER_NAME_MAX,
  TOO_LONG,
  TRANSLATION_MAX,
  WORD_SLUG_MAX,
} from "payload-app/submission-limits";
import { z } from "zod";

/** Required text: empty and one-letter answers get their own message. */
const required = (missing: string, tooShort: string, max: number) =>
  z.string().trim().min(1, missing).min(2, tooShort).max(max, TOO_LONG);

/** Optional text: empty is fine, a single letter is not. */
const optional = (tooShort: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, TOO_LONG)
    .refine((v) => v.length !== 1, tooShort);

/** A list of single-line rows: blank rows are dropped, rows and length are limited. */
const rows = (count: number, rowLimit: number) =>
  z
    .array(z.string().trim().max(rowLimit, TOO_LONG))
    .max(count, TOO_LONG)
    .transform((list) => list.filter(Boolean))
    .default([]);

/** The suggest-word form's fields. The browser validates with it for the messages, the server again for safety. */
export const suggestWordSchema = z.object({
  additionalExamples: rows(ADDITIONAL_EXAMPLES_MAX, ADDITIONAL_EXAMPLE_MAX),
  additionalMeanings: rows(ADDITIONAL_MEANINGS_MAX, ADDITIONAL_MEANING_MAX),
  alternativeSpellings: rows(ALTERNATIVE_SPELLINGS_MAX, ALTERNATIVE_SPELLING_MAX),
  article: z.union([z.literal(""), z.enum(SUGGESTED_ARTICLES)]).default(""),
  berlinerWord: required("Gib das Berliner Wort ein.", "Das Wort ist zu kurz.", BERLINER_WORD_MAX),
  example: optional("Der Beispielsatz ist zu kurz.", SUGGESTED_EXAMPLE_MAX),
  origin: z.string().trim().max(ORIGIN_MAX, TOO_LONG).default(""),
  plural: z.string().trim().max(PLURAL_MAX, TOO_LONG).default(""),
  // TODO(vorschlag): SPEC D2 allows 5 sources, the shared `sourcesField` (SOURCES_MAX, payload submission limits) stops at 3. Raising it touches the contribute form and the CMS too: decide, then change the limit once.
  sources: sourcesField,
  themen: z.array(z.string().max(WORD_SLUG_MAX)).max(30, TOO_LONG).default([]),
  translation: required(
    "Schreib kurz, was das Wort auf Hochdeutsch bedeutet.",
    "Die Bedeutung ist zu kurz.",
    TRANSLATION_MAX,
  ),
  // z.email rejects whitespace, so a CR/LF can never reach a mail header.
  userMail: z.union([
    z.literal(""),
    z.email("Die E-Mail-Adresse sieht nicht vollständig aus.").max(SUGGESTER_MAIL_MAX),
  ]),
  userName: optional("Der Name ist zu kurz.", SUGGESTER_NAME_MAX),
  wordType: z
    .union([z.literal(""), z.enum(WORD_TYPES.map((t) => t.key) as [string, ...string[]])])
    .default(""),
});

export type SuggestWord = z.infer<typeof suggestWordSchema>;
