import type { WordRef as PayloadWordRef } from "payload-app/home-stats";

import { soundex } from "bs-shared/soundex";
// Deep import: the package entry loads all of natural (classifiers, WordNet, ...) for this one function.
import JaroWinklerDistance from "natural/lib/natural/distance/jaro-winkler_distance.js";

export { countLetters } from "payload-app/word-derived";

/** Minimal word shape for cross-word helpers; a `SiteWord` from fetchAllWords satisfies it. */
export type WordRef = PayloadWordRef & { id: number };

// Soundex compare() is exact code equality, so we can bucket by
// code once per array instead of running compare() against all ~6000 words on every page.
const soundexIndexCache = new WeakMap<WordRef[], Map<string, WordRef[]>>();

/** Words (other than `currentWord`) whose berlinerisch shares its Soundex code. */
export const similarSoundingWords = (allWords: WordRef[], currentWord: WordRef): WordRef[] => {
  let index = soundexIndexCache.get(allWords);
  if (!index) {
    index = new Map();
    for (const word of allWords) {
      const { berlinerisch } = word;
      if (!berlinerisch) continue;
      const code = soundex(berlinerisch);
      const bucket = index.get(code);
      if (bucket) bucket.push(word);
      else index.set(code, [word]);
    }
    soundexIndexCache.set(allWords, index);
  }

  const currentBerlinerisch = currentWord.berlinerisch;
  if (!currentBerlinerisch) return [];
  return (index.get(soundex(currentBerlinerisch)) ?? []).filter(
    (word) => word.id !== currentWord.id,
  );
};

/** The letters of a word as 32 bits. Two letters may share a bit: that only weakens the filter, never its result. */
const letterMask = (word: string): number => {
  let mask = 0;
  for (let i = 0; i < word.length; i++) mask |= 1 << (word.charCodeAt(i) & 31);
  return mask;
};
const letterMaskCache = new WeakMap<WordRef[], Int32Array>();
const letterMasks = (allWords: WordRef[]): Int32Array => {
  let masks = letterMaskCache.get(allWords);
  if (!masks) {
    masks = Int32Array.from(allWords, (word) => letterMask(word.berlinerisch));
    letterMaskCache.set(allWords, masks);
  }
  return masks;
};
const bitCount = (bits: number): number => {
  let count = 0;
  for (let rest = bits; rest; rest &= rest - 1) count++;
  return count;
};

// ~6000 comparisons per word: computed once per word and refs array (a cache window), not per request.
const similarWordsCache = new WeakMap<
  WordRef[],
  Map<string, { isSimilar: number; word: WordRef }[]>
>();

/** The words similar in spelling to `currentWord`; memoized per refs array, so do not mutate the result. */
export const similarWords = (
  allWords: WordRef[],
  currentWord: WordRef,
  needsSimilarity?: number,
) => {
  let byWord = similarWordsCache.get(allWords);
  if (!byWord) similarWordsCache.set(allWords, (byWord = new Map()));
  // the headword too: a draft preview shares the id but may spell the word differently
  const key = `${currentWord.id}:${currentWord.berlinerisch}:${needsSimilarity}`;
  const cached = byWord.get(key);
  if (cached) return cached;

  const currentBerlinerisch = currentWord.berlinerisch;
  const results: { isSimilar: number; word: WordRef }[] = [];
  byWord.set(key, results);

  // Pre-filter, exact: it only skips words that cannot reach the threshold. Winkler's score is J + 0.1·l·(1 − J) with
  // l = common prefix (at most 4), so the Jaro part J must reach `needed[l]`. With m matching letters J is at most
  // (m/len1 + m/len2 + 1) / 3, and a letter the other word lacks never matches: that caps m without comparing.
  const needed = [0, 1, 2, 3, 4].map((l) =>
    needsSimilarity === undefined ? 0 : (needsSimilarity - 0.1 * l) / (1 - 0.1 * l) - 1e-9,
  );
  const masks = letterMasks(allWords);
  const currentLength = currentBerlinerisch.length;
  const currentMask = letterMask(currentBerlinerisch);

  for (const [i, word] of allWords.entries()) {
    if (word.id === currentWord.id) continue;
    const candidate = word.berlinerisch;
    const { length } = candidate;
    const mask = masks[i]!;
    const matches = Math.min(
      length - bitCount(mask & ~currentMask),
      currentLength - bitCount(currentMask & ~mask),
    );
    let prefix = 0;
    while (prefix < 4 && prefix < length && candidate[prefix] === currentBerlinerisch[prefix])
      prefix++;
    if ((matches / length + matches / currentLength + 1) / 3 < needed[prefix]!) continue;
    const isSimilar = JaroWinklerDistance(candidate, currentBerlinerisch);
    if (needsSimilarity === undefined || isSimilar >= needsSimilarity) {
      results.push({ isSimilar, word });
    }
  }

  return results;
};

export const capitalizeFirstLetter = (word: string) => {
  return word.charAt(0).toUpperCase() + word.slice(1);
};

export const GERMAN_LETTER_FREQ: Record<string, number> = {
  a: 6.51,
  b: 1.96,
  c: 3.06,
  d: 4.81,
  e: 17.4,
  f: 1.66,
  g: 3.01,
  h: 4.76,
  i: 7.55,
  j: 0.27,
  k: 1.21,
  l: 3.44,
  m: 2.53,
  n: 9.78,
  o: 2.51,
  p: 0.97,
  q: 0.02,
  r: 7.0,
  s: 7.27,
  t: 6.15,
  u: 4.35,
  v: 0.67,
  w: 1.89,
  x: 0.03,
  y: 0.04,
  z: 1.13,
  ß: 0.31,
  ä: 0.54,
  ö: 0.3,
  ü: 0.65,
};

const germanCollator = new Intl.Collator("de");
const sortedWordsCache = new WeakMap<
  WordRef[],
  { sorted: WordRef[]; indexById: Map<WordRef["id"], number> }
>();

export const alphabeticNeighbors = (
  allWords: WordRef[],
  currentWord: WordRef,
  n: number = 3,
): { before: WordRef[]; after: WordRef[] } => {
  let cached = sortedWordsCache.get(allWords);
  if (!cached) {
    const sorted = allWords.toSorted((a, b) =>
      germanCollator.compare(a.berlinerisch.toLowerCase(), b.berlinerisch.toLowerCase()),
    );
    const indexById = new Map<WordRef["id"], number>();
    // First occurrence wins, matching the previous findIndex semantics.
    sorted.forEach((w, i) => {
      if (!indexById.has(w.id)) indexById.set(w.id, i);
    });
    cached = { indexById, sorted };
    sortedWordsCache.set(allWords, cached);
  }
  const { sorted, indexById } = cached;
  const idx = indexById.get(currentWord.id) ?? -1;
  if (idx === -1) return { after: [], before: [] };
  return {
    after: sorted.slice(idx + 1, idx + 1 + n),
    before: sorted.slice(Math.max(0, idx - n), idx).reverse(),
  };
};
