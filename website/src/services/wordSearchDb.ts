import type { Orama, SearchParamsFullText } from "@orama/orama";

import { create, insertMultiple } from "@orama/orama";
import { language, stemmer } from "@orama/stemmers/german";
import { fetchSearchIndex } from "@services/searchIndex.ts";

import type { OramaSearchIndex } from "@/pages/api/search/index.json";

const wordSchema = {
  berlinerischWordTypes: "enum[]",
  dateTs: "number",
  modifiedTs: "number",
  themen: "enum[]",
  wordComponents: "string[]",
  wordGroup: "enum",
  wordProperties: {
    alternativeWords: "string[]",
    audioBerlinerisch: "boolean",
    audioExamples: "boolean",
    berlinerisch: "string",
    berolinismus: "boolean",
    characterLength: "number",
    consonantsCount: "number",
    multipleMeanings: "boolean",
    syllablesCount: "number",
    translations: "string[]",
    vowelsCount: "number",
  },
} as const;

export type WordDb = Orama<typeof wordSchema>;

/** Full-text params shared by the word list and the start page search, so both count the same hits. */
export const FULL_TEXT = {
  boost: {
    wordComponents: 1.0,
    "wordProperties.alternativeWords": 2.5,
    "wordProperties.berlinerisch": 2.5,
    "wordProperties.translations": 1,
  },
  // Only the user-facing text fields.
  properties: [
    "wordComponents",
    "wordProperties.alternativeWords",
    "wordProperties.berlinerisch",
    "wordProperties.translations",
  ],
  threshold: 0.5,
  tolerance: 1,
} satisfies Partial<SearchParamsFullText<WordDb>>;

/** Stemming tokenizer shared by the browser and the server DB. */
const tokenizerConfig = {
  language,
  stemmer,
  stemmerSkipProperties: [
    "wordGroup",
    "modifiedTs",
    "dateTs",
    "wordProperties.berolinismus",
    "berlinerischWordTypes",
    "themen",
  ],
  stemming: true,
};

const INSERT_BATCH = 25;
/** Longest stretch of inserts before other work gets a turn; well under the 50 ms of a long task. */
const SLICE_MS = 12;

/** `scheduler.yield` continues ahead of other queued tasks; without it (Safari, Node) a timer does. */
const yieldToMain = (): Promise<void> => {
  const { scheduler } = globalThis as { scheduler?: { yield?: () => Promise<void> } };
  return scheduler?.yield?.() ?? new Promise((resolve) => setTimeout(resolve));
};

/**
 * Builds the Orama DB from index entries (extra entry fields are ignored by the schema). In slices: in one piece it
 * blocked a mid-range phone for ~1.5 s and every request of the server for ~400 ms. Orama's own `timeout` option
 * does not help, it blocks the thread while it waits.
 */
export async function buildWordDb(entries: OramaSearchIndex[]): Promise<WordDb> {
  const db = create({ components: { tokenizer: tokenizerConfig }, schema: wordSchema });
  let sliceStart = performance.now();
  for (let i = 0; i < entries.length; i += INSERT_BATCH) {
    // oxlint-disable-next-line no-await-in-loop -- one batch after the other is the point: it leaves gaps for other work
    await insertMultiple(db, entries.slice(i, i + INSERT_BATCH));
    if (performance.now() - sliceStart < SLICE_MS) continue;
    // oxlint-disable-next-line no-await-in-loop -- the gap itself
    await yieldToMain();
    sliceStart = performance.now();
  }
  return db;
}

let pending: null | Promise<{ db: WordDb; size: number }> = null;

/**
 * Single-flight guard: build the Orama DB from the search index exactly once per page, even when
 * several callers start before the first one settles (rapid typing on a cold cache would otherwise
 * double-insert documents). Lazy: nothing runs until the first call. On failure the memoized
 * promise is cleared so the next call retries. `size` is the number of indexed words.
 */
export function getWordDb(): Promise<{ db: WordDb; size: number }> {
  pending ??= fetchSearchIndex()
    .then(async (words) => ({ db: await buildWordDb(words), size: words.length }))
    .catch((err: unknown) => {
      pending = null; // allow retry after failure
      throw err;
    });
  return pending;
}
