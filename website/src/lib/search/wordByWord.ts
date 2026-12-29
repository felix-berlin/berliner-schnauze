import { stem } from "@services/wordSearchDb";
import { inSlices } from "@utils/inSlices.ts";

import type { SearchEntry } from "./types";

import { distance } from "./distance";
import { fold, isArticle, normalize, terms } from "./query";
import { fieldsOf } from "./rank";

/** One word of a sentence with the entries it stands for, in either direction; `hits` is empty when none is known. */
export type SentenceWord = { hits: SearchEntry[]; term: string };

/** Synonyms abound ("Geld" has dozens): only the closest ones per word. */
const HITS_PER_WORD = 3;
/** Of a pasted paragraph only the first words are looked up; the rest is dropped, not listed as unknown. */
const MAX_WORDS = 20;

/** Berlin words and Hochdeutsch meanings, each also by its stem ("kleene" → "kleen"). */
type Lookup = Record<
  "meanings" | "meaningStems" | "words" | "wordStems",
  Map<string, SearchEntry[]>
>;

const add = (map: Map<string, SearchEntry[]>, key: string, entry: SearchEntry) => {
  const list = map.get(key);
  if (!list) map.set(key, [entry]);
  else if (!list.includes(entry)) list.push(entry);
};

const LEAD = /^(?:der|die|das|ein|eine|sich) (?=\S+$)/;

/** "einer, der hinkt" describes someone: neither "einer" nor "hinkt" is a meaning. The verb at the end tells it from "der Bruder". */
const DESCRIBED =
  /[^,;/]+,\s+(?:der|die|das|dem|den|dessen|deren)\s(?:[^,;/]*\s)?\p{Ll}[^\s,;/]*\s*(?=[,;/]|$)/gu;

/** "große, zänkische Frau": the first of two adjectives (same ending, noun after them) is no meaning. */
const STACKED = /(?<!\p{L})\p{Ll}+(e|er|es),\s+(?=\p{Ll}+\1\s+\p{Lu})/gu;

/**
 * The single words a meaning consists of: "schauen, gucken" gives both, "der Kuchen" gives "kuchen". A meaning that only
 * holds in a phrase ("aus (in der Wendung »…«)") says nothing about the word alone.
 */
const singleMeanings = (meaning: string): string[] =>
  /wendung/i.test(meaning)
    ? []
    : meaning
        .replaceAll(/\([^)]*\)/g, " ")
        .replaceAll(DESCRIBED, " ")
        .replaceAll(STACKED, "")
        .split(/[,;/]/)
        .flatMap((part) => {
          const words = terms(fold(normalize(part).replace(LEAD, "")));
          return words.length === 1 ? words : [];
        });

// Built with the first sentence, kept as long as the entries are.
const lookups = new WeakMap<SearchEntry[], Promise<Lookup>>();

async function buildLookup(entries: SearchEntry[]): Promise<Lookup> {
  const lookup: Lookup = {
    meaningStems: new Map(),
    meanings: new Map(),
    wordStems: new Map(),
    words: new Map(),
  };
  await inSlices(entries, (batch) => {
    for (const entry of batch) {
      for (const { parts } of fieldsOf(entry).words) {
        if (parts.length !== 1) continue;
        add(lookup.words, parts[0]!, entry);
        add(lookup.wordStems, stem(parts[0]!), entry);
      }
      for (const word of entry.wordProperties.translations.flatMap(singleMeanings)) {
        add(lookup.meanings, word, entry);
        add(lookup.meaningStems, stem(word), entry);
      }
    }
  });
  return lookup;
}

/** Closest spelling first: for "kaufen" the dialect form "koofen" beats slang like "abstauben". */
const byLikeness = (term: string, entries: SearchEntry[]): SearchEntry[] =>
  entries
    .map((entry) => ({
      d: distance(term, fieldsOf(entry).words[0]!.text),
      entry,
    }))
    .sort((a, b) => a.d - b.d)
    .map(({ entry }) => entry);

/** "kauft" → "kaufen": the stemmer leaves this ending on. */
const infinitive = (term: string): string => term.replace(/(?<=..)t$/, "en");

/** Looks up every word of a sentence on its own; an unknown article is left out. [] for a single word, or when nothing but articles is known. */
export async function wordByWord(entries: SearchEntry[], q: string): Promise<SentenceWord[]> {
  const words = [...new Set(terms(q))];
  if (words.length < 2) return [];
  let lookup = lookups.get(entries);
  if (!lookup) {
    lookups.set(entries, (lookup = buildLookup(entries)));
    lookup.catch(() => lookups.delete(entries)); // a failed build is tried again with the next sentence
  }
  const { meanings, meaningStems, words: berlin, wordStems } = await lookup;
  // Berlin words first, then meanings.
  const exact = (form: string) =>
    (berlin.get(form) ?? []).concat(byLikeness(form, meanings.get(form) ?? []));

  const found = words.slice(0, MAX_WORDS).map((term) => {
    const key = fold(term);
    // One step at a time: "bett" is no "beten" as long as it is known itself.
    let hits = exact(key);
    if (isArticle(key)) return { hits: [...new Set(hits)].slice(0, HITS_PER_WORD), term };
    if (!hits.length) hits = exact(infinitive(key));
    if (!hits.length) {
      const root = stem(key);
      hits = byLikeness(key, (wordStems.get(root) ?? []).concat(meaningStems.get(root) ?? []));
    }
    return { hits: [...new Set(hits)].slice(0, HITS_PER_WORD), term };
  });
  const known = found.filter(({ hits, term }) => hits.length || !isArticle(term));
  // "das" alone ("det") explains no sentence.
  return known.some(({ hits, term }) => hits.length && !isArticle(term)) ? known : [];
}
