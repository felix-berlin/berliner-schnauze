import { stem } from "@services/wordSearchDb";
import { inSlices } from "@utils/inSlices.ts";

import type { SearchEntry } from "./types";

import { distance } from "./distance";
import { fold, normalize, terms } from "./query";

/** One word of a sentence with the entries it stands for, in either direction; `hits` is empty when none is known. */
export type SentenceWord = { hits: SearchEntry[]; term: string };

/** Synonyms abound ("Geld" has dozens): only the closest ones per word. */
const HITS_PER_WORD = 3;
/** Words looked up at most, for a pasted paragraph. */
const MAX_WORDS = 20;

/** Kinds of match, best first: Berlin word, Hochdeutsch meaning, then both again by their stem ("kleene" → "kleen"). */
type Lookup = [
  words: Map<string, SearchEntry[]>,
  meanings: Map<string, SearchEntry[]>,
  wordStems: Map<string, SearchEntry[]>,
  meaningStems: Map<string, SearchEntry[]>,
];

const add = (map: Map<string, SearchEntry[]>, key: string, entry: SearchEntry) => {
  const list = map.get(key);
  if (!list) map.set(key, [entry]);
  else if (!list.includes(entry)) list.push(entry);
};

const LEAD = /^(?:der|die|das|ein|eine|sich) (?=\S+$)/;

/**
 * The single words a meaning consists of: "schauen, gucken" gives both, "der Kuchen" gives "kuchen". A meaning that only
 * holds in a phrase ("aus (in der Wendung »…«)") says nothing about the word alone.
 */
const singleMeanings = (meaning: string): string[] =>
  /wendung/i.test(meaning)
    ? []
    : meaning
        .replaceAll(/\([^)]*\)/g, " ")
        .split(/[,;/]/)
        .flatMap((part) => {
          const words = terms(fold(normalize(part).replace(LEAD, "")));
          return words.length === 1 ? words : [];
        });

// Built with the first sentence, kept as long as the entries are.
const lookups = new WeakMap<SearchEntry[], Promise<Lookup>>();

async function buildLookup(entries: SearchEntry[]): Promise<Lookup> {
  const lookup: Lookup = [new Map(), new Map(), new Map(), new Map()];
  const [words, meanings, wordStems, meaningStems] = lookup;
  await inSlices(entries, (batch) => {
    for (const entry of batch) {
      const { berlinerisch, translations } = entry.wordProperties;
      // Optional at runtime: the service worker may still serve an index cached before this field existed.
      const { alternativeWords = [] } = entry.wordProperties as Partial<
        SearchEntry["wordProperties"]
      >;
      for (const word of [berlinerisch, ...alternativeWords]) {
        const parts = terms(fold(normalize(word)));
        if (parts.length !== 1) continue;
        add(words, parts[0]!, entry);
        add(wordStems, stem(parts[0]!), entry);
      }
      for (const word of translations.flatMap(singleMeanings)) {
        add(meanings, word, entry);
        add(meaningStems, stem(word), entry);
      }
    }
  });
  return lookup;
}

/** Closest spelling first: for "kaufen" the dialect form "koofen" beats slang like "abstauben". */
const byLikeness = (term: string, entries: SearchEntry[]): SearchEntry[] =>
  entries
    .map((entry) => ({
      d: distance(term, fold(normalize(entry.wordProperties.berlinerisch))),
      entry,
    }))
    .sort((a, b) => a.d - b.d)
    .map(({ entry }) => entry);

/** "kauft" → "kaufen": the stemmer leaves this ending on. */
const infinitive = (term: string): string => term.replace(/(?<=..)t$/, "en");

/** Looks up every word of a sentence on its own. [] for a single word, or when no word is known. */
export async function wordByWord(entries: SearchEntry[], q: string): Promise<SentenceWord[]> {
  const words = [...new Set(terms(q))];
  if (words.length < 2) return [];
  let lookup = lookups.get(entries);
  if (!lookup) lookups.set(entries, (lookup = buildLookup(entries)));
  const [exactWords, exactMeanings, wordStems, meaningStems] = await lookup;

  const found = words.slice(0, MAX_WORDS).map((term) => {
    const key = fold(term);
    const exact = [key, infinitive(key)].flatMap((form) =>
      (exactWords.get(form) ?? []).concat(byLikeness(form, exactMeanings.get(form) ?? [])),
    );
    const hits = exact.length
      ? exact
      : byLikeness(key, (wordStems.get(stem(key)) ?? []).concat(meaningStems.get(stem(key)) ?? []));
    return { hits: [...new Set(hits)].slice(0, HITS_PER_WORD), term };
  });
  return found.some(({ hits }) => hits.length) ? found : [];
}
