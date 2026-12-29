import { stemmer } from "@orama/stemmers/german";
import { fetchSearchIndex } from "@services/searchIndex.ts";
import { inSlices } from "@utils/inSlices.ts";
import MiniSearch, { type SearchOptions } from "minisearch";

import type { SearchIndexEntry } from "@/pages/api/search/index.json";

/** The full-text index plus the entries it was built from; a hit's id is the entry's position. */
export type WordDb = { entries: SearchIndexEntry[]; index: MiniSearch<IndexedDoc> };
type WordHit = { entry: SearchIndexEntry; score: number };

type IndexedDoc = { entry: SearchIndexEntry; id: number };

/** The only fields that are searched: the user-facing texts and the derived compound parts. */
const FIELDS: Record<string, (entry: SearchIndexEntry) => string | string[] | undefined> = {
  // Optional at runtime: the service worker may still serve an index cached before this field existed.
  alternativeWords: (e) => e.wordProperties.alternativeWords,
  berlinerisch: (e) => e.wordProperties.berlinerisch,
  translations: (e) => e.wordProperties.translations,
  wordComponents: (e) => e.wordComponents,
};

/** A single letter matches a large part of the index: loosely only as the last word, which may still be being typed. */
const matchesLoosely = (term: string, i: number, all: string[]): boolean =>
  term.length > 1 || i === all.length - 1;

/** Base options of `searchWords`. */
const FULL_TEXT = {
  boost: { alternativeWords: 2.5, berlinerisch: 2.5 },
  fuzzy: 1,
  prefix: matchesLoosely,
  // Each word once: a repeated one costs a full lookup again.
  tokenize: (text: string) => [...new Set(tokenize(text))].filter(Boolean),
  // An exact match weighs 1. A typo match far less, or a similar-looking word outranks the start of the right one.
  weights: { fuzzy: 0.1, prefix: 0.6 },
} satisfies SearchOptions;

/** From this many hits with every search word on, hits with only some of them are left out. */
const ENOUGH_FULL_HITS = 6;

const tokenize = (text: string): string[] => text.normalize("NFC").split(/[^\p{L}\p{N}]+/u);

/** Stem without accents ("Café" finds "Cafe"); the stemmer itself turns ß into ss and drops umlauts. */
export const stem = (term: string): string =>
  stemmer(term.toLowerCase()).normalize("NFD").replaceAll(/\p{M}/gu, "");

/** Builds the full-text index from the index entries. In slices: in one piece it froze phones. */
export async function buildWordDb(entries: SearchIndexEntry[]): Promise<WordDb> {
  const index = new MiniSearch<IndexedDoc>({
    extractField: (doc, field) =>
      field === "id" ? doc.id : [FIELDS[field]?.(doc.entry) ?? []].flat().join(" "),
    fields: Object.keys(FIELDS),
    processTerm: stem,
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
  const wanted = new Set(tokenize(query).map(stem).filter(Boolean)).size;
  const found = db.index.search(query, {
    ...FULL_TEXT,
    fuzzy: (...word) => typos && matchesLoosely(...word) && FULL_TEXT.fuzzy,
  });
  const full = found.filter((hit) => hit.queryTerms.length === wanted);
  const hits =
    full.length >= ENOUGH_FULL_HITS
      ? full
      : [...full, ...found.filter((hit) => hit.queryTerms.length < wanted)];
  return hits.map(({ id, score }) => ({ entry: db.entries[id as number]!, score }));
}

let pending: null | Promise<WordDb> = null;

/**
 * Single-flight guard: build the index exactly once per page, even when several callers start before the first one
 * settles. Lazy: nothing runs until the first call. On failure the memoized promise is cleared so the next call
 * retries.
 */
export function getWordDb(): Promise<WordDb> {
  pending ??= fetchSearchIndex()
    .then(buildWordDb)
    .catch((err: unknown) => {
      pending = null; // allow retry after failure
      throw err;
    });
  return pending;
}
