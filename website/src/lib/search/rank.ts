import { inSlices } from "@utils/inSlices.ts";
import { soundex } from "bs-shared/soundex";

import type { ListRow, RankedHit, SearchEntry, Tier } from "./types";

import { fold, normalize, terms } from "./query";

/** Fuzzy (sounds-like) hits only show when there are fewer real hits than this. */
export const FUZZY_BELOW = 5;

type Field = { parts: string[]; text: string };
type Fields = { translations: Field[]; words: Field[] };

const toField = (raw: string): Field => {
  const text = fold(normalize(raw));
  return { parts: terms(text), text };
};

// The normalized texts of an entry, prepared once: normalizing ~6000 entries per keystroke was most of a search.
const fieldsByEntry = new WeakMap<SearchEntry, Fields>();
export const fieldsOf = (entry: SearchEntry): Fields => {
  let fields = fieldsByEntry.get(entry);
  if (!fields) {
    const { berlinerisch, translations } = entry.wordProperties;
    // Optional at runtime: the service worker may still serve an index cached before this field existed.
    const { alternativeWords = [] } = entry.wordProperties as Partial<
      SearchEntry["wordProperties"]
    >;
    fields = {
      translations: translations.map(toField),
      // An alternative spelling ("Schisslaweng" for "Cislaweng") ranks like the headword itself; the best one wins.
      words: [berlinerisch, ...alternativeWords].map(toField),
    };
    fieldsByEntry.set(entry, fields);
  }
  return fields;
};

/** Prepares all entries ahead of the first search, which would otherwise do it in one piece (~200 ms on a phone). */
export const prepareRanking = (entries: SearchEntry[]): Promise<void> =>
  inSlices(entries, (batch) => batch.forEach(fieldsOf));

/** True if every search word is a prefix of a word in the text: "stink fü" covers "stinkende Füße". */
const coversTerm = ({ parts }: Field, qTerms: string[]) =>
  qTerms.every((t) => parts.some((part) => part.startsWith(t)));

/** `q` must be normalized. null = no match. */
export function tierOf(
  entry: SearchEntry,
  q: string,
  qTerms = terms(q),
  qSoundex = soundex(q),
): Tier | null {
  if (!q || !qTerms.length) return null;
  q = fold(q);
  qTerms = qTerms.map(fold);
  const { translations, words } = fieldsOf(entry);
  if (words.some((w) => w.text === q)) return 0;
  if (words.some((w) => w.text.startsWith(q))) return 1;
  // includes: "Splitterbrötchen" for "brötchen"
  if (words.some((w) => w.text.includes(q) || coversTerm(w, qTerms))) return 2;
  if (translations.some((t) => t.text === q)) return 3;
  if (translations.some((t) => coversTerm(t, qTerms))) return 4;
  return entry.form.soundex && entry.form.soundex === qSoundex ? 5 : null;
}

/** Stable: tier, then full-text score (by slug) descending. The scores are costly: asked for only with hits to order. */
export function rankHits(
  entries: SearchEntry[],
  q: string,
  scoresOf = () => new Map<string, number>(),
): RankedHit[] {
  const nq = normalize(q);
  const qTerms = [...new Set(terms(nq))];
  const qSoundex = soundex(nq);
  const hits: RankedHit[] = [];
  for (const entry of entries) {
    const tier = tierOf(entry, nq, qTerms, qSoundex);
    if (tier !== null) hits.push({ entry, tier });
  }
  const scores = hits.length > 1 ? scoresOf() : new Map<string, number>();
  const score = (h: RankedHit) => scores.get(h.entry.slug) ?? 0;
  hits.sort((a, b) => a.tier - b.tier || score(b) - score(a));
  const real = hits.filter((h) => h.tier < 5);
  return real.length < FUZZY_BELOW ? hits : real;
}

export function withDividers(hits: RankedHit[]): ListRow[] {
  const rows: ListRow[] = [];
  hits.forEach((hit, i) => {
    const prev = hits[i - 1];
    if (hit.tier === 5 && prev?.tier !== 5) {
      rows.push({ kind: "divider", label: "Klingt ähnlich" });
    } else if ((hit.tier === 3 || hit.tier === 4) && prev && prev.tier < 3) {
      rows.push({ kind: "divider", label: "Ab hier: Treffer in der Bedeutung" });
    }
    rows.push({ hit, kind: "hit" });
  });
  return rows;
}
