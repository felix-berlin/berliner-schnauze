import { stemmer } from "@orama/stemmers/german";
import { fetchSearchIndex } from "@services/searchIndex.ts";
import { inSlices } from "@utils/inSlices.ts";
import MiniSearch, { type SearchOptions } from "minisearch";

import type { SearchIndexEntry } from "@/pages/api/search/index.json";

/** The full-text index plus the entries it was built from; a hit's id is the entry's position. */
export type WordDb = { entries: SearchIndexEntry[]; index: MiniSearch<IndexedDoc> };
export type WordHit = { entry: SearchIndexEntry; score: number };

type IndexedDoc = { entry: SearchIndexEntry; id: number };

/** The user-facing text fields, the only ones that are searched. */
const FIELDS: Record<string, (entry: SearchIndexEntry) => string | string[] | undefined> = {
  // Optional at runtime: the service worker may still serve an index cached before this field existed.
  alternativeWords: (e) => e.wordProperties.alternativeWords,
  berlinerisch: (e) => e.wordProperties.berlinerisch,
  translations: (e) => e.wordProperties.translations,
  wordComponents: (e) => e.wordComponents,
};

/** Shared by the word list and the start page search, so both rank the same hits. */
const FULL_TEXT = {
  boost: { alternativeWords: 2.5, berlinerisch: 2.5 },
  fuzzy: 1,
  prefix: true,
  // An exact match weighs 1. A typo match far less, or a similar-looking word outranks the start of the right one.
  weights: { fuzzy: 0.1, prefix: 0.6 },
} satisfies SearchOptions;

/** From this many hits with every search word on, hits with only some of them are left out. */
const ENOUGH_FULL_HITS = 6;

/** More typos than FULL_TEXT allows, for "Meintest du X oder Y?". */
const SIMILAR_TYPOS = 3;

const tokenize = (text: string): string[] => text.normalize("NFC").split(/[^\p{L}\p{N}]+/u);

/** Stem without accents ("Café" finds "Cafe"); the stemmer itself turns ß into ss and drops umlauts. */
const processTerm = (term: string): string =>
  stemmer(term.toLowerCase()).normalize("NFD").replaceAll(/\p{M}/gu, "");

/** Builds the full-text index from the index entries. In slices: in one piece it froze phones. */
export async function buildWordDb(entries: SearchIndexEntry[]): Promise<WordDb> {
  const index = new MiniSearch<IndexedDoc>({
    extractField: (doc, field) =>
      field === "id" ? doc.id : [FIELDS[field]?.(doc.entry) ?? []].flat().join(" "),
    fields: Object.keys(FIELDS),
    processTerm,
    tokenize,
  });
  await inSlices(
    entries.map((entry, id) => ({ entry, id })),
    (batch) => index.addAll(batch),
  );
  return { entries, index };
}

/**
 * Best hits first, with word starts and one typo per word (`typos: false` turns that off). Hits with every search word
 * come before those with only some of them, which just fill up a short list.
 */
export function searchWords(db: WordDb, query: string, { typos = true } = {}): WordHit[] {
  const wanted = new Set(tokenize(query).map(processTerm).filter(Boolean)).size;
  const found = db.index.search(query, { ...FULL_TEXT, fuzzy: typos && FULL_TEXT.fuzzy });
  const full = found.filter((hit) => hit.queryTerms.length === wanted);
  const hits =
    full.length >= ENOUGH_FULL_HITS
      ? full
      : [...full, ...found.filter((hit) => hit.queryTerms.length < wanted)];
  return hits.map(({ id, score }) => ({ entry: db.entries[id as number]!, score }));
}

/** Headwords spelled roughly like the query, for a search without hits. */
export const similarWords = (db: WordDb, query: string, limit: number): SearchIndexEntry[] =>
  db.index
    .search(query, { ...FULL_TEXT, fields: ["berlinerisch"], fuzzy: SIMILAR_TYPOS })
    .slice(0, limit)
    .map(({ id }) => db.entries[id as number]!);

let pending: null | Promise<{ db: WordDb; size: number }> = null;

/**
 * Single-flight guard: build the index exactly once per page, even when several callers start before the first one
 * settles. Lazy: nothing runs until the first call. On failure the memoized promise is cleared so the next call
 * retries. `size` is the number of indexed words.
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
