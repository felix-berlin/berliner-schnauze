import { newSourceRow, sourcesError, sourcesPayload, type SourceDraft } from "@lib/sources.ts";
import { ALTERNATIVE_SPELLING_MAX, ALTERNATIVE_SPELLINGS_MAX } from "payload-app/submission-limits";

/** Rows of every list in "Mehr zum Wort" (further meanings, further examples). */
export const LIST_MAX = 5;

/** The word types of the toggle; the API route maps a key to the `word-types` entry by its German name. */
export const WORD_TYPES = [
  { key: "noun", label: "Substantiv" },
  { key: "verb", label: "Verb" },
  { key: "adjective", label: "Adjektiv" },
  { key: "adverb", label: "Adverb" },
  { key: "other", label: "Andere" },
] as const;

export const ARTICLES = ["der", "die", "das"] as const;

/** What the visitor types. Name and e-mail are not part of it: they never reach the draft (see storage.ts). */
export type VorschlagForm = {
  article: string;
  examples: string[];
  meaning: string;
  meanings: string[];
  origin: string;
  plural: string;
  sources: SourceDraft[];
  spellings: string;
  themen: string[];
  wordType: string;
  example: string;
  word: string;
};

export type VorschlagProfile = { email: string; name: string };

export const emptyForm = (): VorschlagForm => ({
  article: "",
  example: "",
  examples: [],
  meaning: "",
  meanings: [],
  origin: "",
  plural: "",
  sources: [],
  spellings: "",
  themen: [],
  word: "",
  wordType: "",
});

export type FieldKey = "email" | "meaning" | "sources" | "word";
export type Errors = Partial<Record<FieldKey, string>>;

export const MESSAGES = {
  email: "Die E-Mail-Adresse sieht nicht vollständig aus.",
  meaning: "Schreib kurz, was das Wort auf Hochdeutsch bedeutet.",
  word: "Gib das Berliner Wort ein.",
} as const;

// The server's rule (zod's z.email, copied so zod stays out of the bundle; a test holds them together): an address it
// refuses must be marked in the form.
const EMAIL =
  /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

/** Required fields, link and e-mail format. Runs on submit (`novalidate`), then live per field. */
export const validate = (form: VorschlagForm, profile: VorschlagProfile): Errors => {
  const errors: Errors = {};
  if (!form.word.trim()) errors.word = MESSAGES.word;
  if (!form.meaning.trim()) errors.meaning = MESSAGES.meaning;
  const email = profile.email.trim();
  if (email && !EMAIL.test(email)) errors.email = MESSAGES.email;
  const sources = sourcesError(form.sources);
  if (sources) errors.sources = sources;
  return errors;
};

/** Heading of the error list: counts what is missing, else what is wrong. */
export const summaryTitle = (errors: Errors): string => {
  const missing = Number(Boolean(errors.word)) + Number(Boolean(errors.meaning));
  const count = missing || Object.keys(errors).length;
  const noun = count === 1 ? "Eine Angabe" : "Zwei Angaben";
  if (missing) return `${noun} ${count === 1 ? "fehlt" : "fehlen"} noch.`;
  return `${noun} ${count === 1 ? "stimmt" : "stimmen"} noch nicht.`;
};

/** The body of POST /api/suggest-word (without the captcha token). Blank rows and blank text drop out. */
export const toPayload = (form: VorschlagForm, profile: VorschlagProfile) => {
  const filled = (rows: string[]) => rows.map((r) => r.trim()).filter(Boolean);
  return {
    additionalExamples: filled(form.examples),
    additionalMeanings: filled(form.meanings),
    alternativeSpellings: form.spellings
      .split(",")
      .map((s) => s.trim().slice(0, ALTERNATIVE_SPELLING_MAX))
      .filter(Boolean)
      // The server refuses more; a list that can never be sent would be a dead end.
      .slice(0, ALTERNATIVE_SPELLINGS_MAX),
    article: form.wordType === "noun" ? form.article : "",
    berlinerWord: form.word.trim(),
    example: form.example.trim(),
    origin: form.origin.trim(),
    plural: form.wordType === "noun" ? form.plural.trim() : "",
    sources: sourcesPayload(form.sources),
    themen: form.themen,
    translation: form.meaning.trim(),
    userMail: profile.email.trim(),
    userName: profile.name.trim(),
    wordType: form.wordType,
  };
};
export type VorschlagPayload = ReturnType<typeof toPayload>;

/** The form a queued payload came from, so a refused suggestion can go back into the draft. */
export const fromPayload = (payload: VorschlagPayload): VorschlagForm => ({
  article: payload.article,
  example: payload.example,
  examples: payload.additionalExamples,
  meaning: payload.translation,
  meanings: payload.additionalMeanings,
  origin: payload.origin,
  plural: payload.plural,
  sources: (payload.sources ?? []).map((s) =>
    Object.assign(newSourceRow(), { text: s.text ?? "", url: s.url ?? "" }),
  ),
  spellings: payload.alternativeSpellings.join(", "),
  themen: payload.themen,
  word: payload.berlinerWord,
  wordType: payload.wordType,
});

/** Case, umlaut spelling and surrounding space do not make a different word ("Kühl" = "kuehl" = " KÜHL "). */
export const normalizeWord = (value: string): string =>
  value
    .trim()
    .toLocaleLowerCase("de")
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replaceAll("ß", "ss")
    .replace(/\s+/g, " ");

export const DUPLICATE_MIN = 3;

/** The hit whose spelling is exactly the typed word (normalised), or undefined. Fewer than 3 characters never match. */
export const findExact = <T extends { label: string }>(
  term: string,
  hits: readonly T[],
): T | undefined => {
  const key = normalizeWord(term);
  return key.length < DUPLICATE_MIN ? undefined : hits.find((h) => normalizeWord(h.label) === key);
};
