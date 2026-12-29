import { searchWords, type WordDb } from "@services/wordSearchDb";
import { soundex } from "bs-shared/soundex";

import type { SearchState } from "./state";
import type { ListRow, RankedHit, SearchEntry } from "./types";

import { distance } from "./distance";
import { facets } from "./facets";
import { matches } from "./filters";
import { isArticle, normalize, terms } from "./query";
import { rankHits, withDividers } from "./rank";
import { sortHits } from "./sort";
import { effectiveSort } from "./state";
import { type SentenceWord, wordByWord } from "./wordByWord";

export type SearchContext = {
  trendRanks: Map<string, number>;
  wotd?: string;
};
export type SearchResult = {
  /** What the hits and suggestions answer, for the marks: the query, without its articles if it found nothing with them. */
  q: string;
  rows: ListRow[];
  total: number;
  /** Hits before the filters: 0 with total 0 means the query itself found nothing. */
  unfiltered: number;
  facets: ReturnType<typeof facets>;
  note:
    | "alle in der Bedeutung"
    | "erst im Wort, dann in der Bedeutung"
    | `Treffer in der Bedeutung, enthalten „${string}“`
    | null;
  /** „Meinste“: only when total === 0 and q is set. */
  suggestions: SearchEntry[];
  /** A sentence that no entry contains, word by word; [] otherwise or when none of its words (articles aside) is known. */
  sentence: SentenceWord[];
};

const SUGGESTIONS = 3;

/**
 * Same sound (`sounds: false` turns that off) or within two edits, closest first. Ignores filters: the user typed
 * something unknown.
 */
export function didYouMean(
  entries: SearchEntry[],
  q: string,
  { sounds = true } = {},
): SearchEntry[] {
  const nq = normalize(q);
  const sx = sounds && soundex(nq);
  return entries
    .flatMap((entry) => {
      const word = normalize(entry.wordProperties.berlinerisch);
      const sound = !!sx && entry.form.soundex === sx;
      // More than 2 letters longer or shorter is never within two edits: skip the O(n·m) distance.
      if (Math.abs(word.length - nq.length) > 2) return sound ? [{ d: Infinity, entry }] : [];
      const d = distance(nq, word);
      return d <= 2 || sound ? [{ d, entry }] : [];
    })
    .sort((a, b) => a.d - b.d)
    .slice(0, SUGGESTIONS)
    .map(({ entry }) => entry);
}

const isKnown = (hits: RankedHit[]): boolean => hits.some((h) => h.tier < 5);

function noteOf(hits: RankedHit[], q: string): SearchResult["note"] {
  const word = hits.some((h) => h.tier < 3);
  const meaning = hits.filter((h) => h.tier === 3 || h.tier === 4);
  if (!meaning.length) return null;
  if (word) return "erst im Wort, dann in der Bedeutung";
  // shortcut: SPEC does not say when "enthalten" applies; used for partial-only meaning hits.
  return meaning.every((h) => h.tier === 4)
    ? `Treffer in der Bedeutung, enthalten „${q}“`
    : "alle in der Bedeutung";
}

function withLetters(hits: RankedHit[]): ListRow[] {
  const counts = new Map<string, number>();
  for (const { entry } of hits) counts.set(entry.wordGroup, (counts.get(entry.wordGroup) ?? 0) + 1);
  const rows: ListRow[] = [];
  let last: string | undefined;
  for (const hit of hits) {
    const letter = hit.entry.wordGroup;
    if (letter !== last) rows.push({ count: counts.get(letter)!, kind: "letter", letter });
    last = letter;
    rows.push({ hit, kind: "hit" });
  }
  return rows;
}

/** `db` is only needed for a query, where its scores order the hits within a tier. */
export async function runSearch(
  db: WordDb | undefined,
  entries: SearchEntry[],
  state: SearchState,
  ctx: SearchContext,
): Promise<SearchResult> {
  // A plain copy: the island passes a reactive state, and every read through Vue's proxy costs, thousands of words long.
  const s = {
    ...state,
    content: [...state.content],
    pos: [...state.pos],
    themes: [...state.themes],
  };
  const sort = effectiveSort(s);
  const q = normalize(s.q);

  if (!terms(q).length) {
    const hits = sortHits(
      entries.filter((e) => matches(e, s)).map((entry) => ({ entry, tier: 0 as const })),
      sort,
      ctx,
    );
    return {
      facets: facets(entries, s),
      note: null,
      q: "",
      rows: sort === "az" ? withLetters(hits) : hits.map((hit) => ({ hit, kind: "hit" })),
      sentence: [],
      suggestions: [],
      total: hits.length,
      unfiltered: entries.length,
    };
  }

  // The full-text index only supplies scores for tie-breaking; membership comes from the tiers.
  if (!db) throw new Error("runSearch: a query needs the word db");
  const rank = (query: string) =>
    rankHits(
      entries,
      query,
      () => new Map(searchWords(db, query).map((h) => [h.entry.slug, h.score])),
    );
  let asked = s.q.trim();
  let ranked = rank(q);
  let sentence: SentenceWord[] = [];
  if (!isKnown(ranked)) {
    // Only now without the articles: "der Mensch" may well be part of a saying.
    const words = terms(q);
    const bare = words.filter((term) => !isArticle(term));
    const withArticle = bare.length > 0 && bare.length < words.length;
    const retry = withArticle ? rank(bare.join(" ")) : [];
    if (!isKnown(retry)) sentence = await wordByWord(entries, q);
    if (sentence.length) ranked = []; // sound-alikes say nothing about a sentence
    else if (withArticle) {
      // Also without a hit: "die Schripe" is a typo in "Schrippe".
      ranked = retry;
      asked = bare.join(" ");
    }
  }
  const hits = sortHits(
    ranked.filter((h) => matches(h.entry, s)),
    sort,
    ctx,
  );
  return {
    facets: facets(
      ranked.map((h) => h.entry),
      s,
    ),
    note: noteOf(hits, asked),
    q: asked,
    rows: sort === "beste" ? withDividers(hits) : hits.map((hit) => ({ hit, kind: "hit" })),
    sentence,
    suggestions: hits.length ? [] : didYouMean(entries, asked, { sounds: !sentence.length }),
    total: hits.length,
    unfiltered: ranked.length,
  };
}

const STOP_WORDS = new Set(
  "aber also auch aus bei bin bis das dass dem den der des die ein eine einem einen einer eines für hat hast haben ich im in ist jemand mit man mich mir nach nicht oder sie sehr sind und uns viel viele vom von war was wie wir zu zum".split(
    " ",
  ),
);

/** Candidates for the on-device AI: every long non-stop word plus the whole query, earlier terms weigh more. */
export async function semanticCandidates(
  db: WordDb,
  entries: SearchEntry[],
  s: SearchState,
  limit = 40,
): Promise<SearchEntry[]> {
  const q = normalize(s.q);
  const uniqueTerms = [...terms(q).filter((t) => t.length > 3 && !STOP_WORDS.has(t)), q].filter(
    (t, i, all) => t && all.indexOf(t) === i,
  );
  const bySlug = new Map(entries.map((e) => [e.slug, e]));
  const combined = new Map<string, number>();
  for (const [i, term] of uniqueTerms.entries()) {
    for (const { entry, score } of searchWords(db, term, { typos: i === 0 })) {
      combined.set(entry.slug, (combined.get(entry.slug) ?? 0) + score / (i + 1));
    }
  }
  return [...combined]
    .sort((a, b) => b[1] - a[1])
    .flatMap(([slug]) => bySlug.get(slug) ?? [])
    .filter((e) => matches(e, s))
    .slice(0, limit);
}
