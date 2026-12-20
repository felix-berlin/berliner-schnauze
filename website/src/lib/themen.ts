// Themen v1 (docs/design/themen-v1/SPEC.md): pure rules for the Thema page and the overview. Server and browser
// share them (sorting, letters, search, overlaps); no Payload imports.

/** Search and filter start at this many characters (SPEC D). */
export const MIN_QUERY = 2;
/** „Zum Einstieg“: at most 8 cards, the block drops below 4 (SPEC B3). */
export const EINSTIEG_MAX = 8;
export const EINSTIEG_MIN = 4;
/** Filter pills: the 5 largest overlaps with at least 5 shared words (SPEC F). */
export const PILLS_MAX = 5;
export const PILL_MIN_SHARED = 5;
/** Related Themen: up to 5, each with 3 shared words (SPEC B6). */
export const RELATED_MAX = 5;
export const RELATED_EXAMPLES = 3;
/** A Thema below this many words is noindex (SPEC G, decided for H7). */
export const NOINDEX_BELOW = 20;
export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
/** Section of a word that starts with no letter A–Z (digit, quote). */
export const OTHER_LETTER = "#";

const MARKS = /\p{M}/gu;

/**
 * One character folded for search: lower case, accents dropped (ä = a, é = e). Keeps length 1 for every precomposed
 * character, so a match in the folded text has the same offsets in the original (ß stays ß).
 */
const foldChar = (c: string): string => {
  const folded = c.normalize("NFD").replace(MARKS, "").toLocaleLowerCase("de");
  return folded.length === 1 ? folded : c.toLocaleLowerCase("de");
};

/**
 * Text folded for search, same length as `text.normalize("NFC")` (see foldChar). NFC first, so a decomposed „A“ plus
 * combining diaeresis folds like „Ä“.
 */
export const fold = (text: string): string => Array.from(text.normalize("NFC"), foldChar).join("");

/** German collation on the base letter: Ä sorts as A, case ignored (SPEC B4 „Reihenfolge“). */
const collator = new Intl.Collator("de", { numeric: true, sensitivity: "base" });
export const compareWords = (a: string, b: string): number => collator.compare(a, b);

/**
 * The section letter of a word: its first letter or digit after folding, leading punctuation skipped („’n Ding“
 * under N, Ä under A); a digit or anything else goes to OTHER_LETTER.
 */
export const letterOf = (word: string): string => {
  const first = fold(word).match(/[\p{L}\p{N}]/u)?.[0] ?? "";
  return /^[a-z]$/.test(first) ? first.toUpperCase() : OTHER_LETTER;
};

export type Entry = {
  /** The word (`berlinerisch`). */
  word: string;
  slug: string;
  /** Meanings (`translations[].translation`), empty ones dropped. */
  meanings: string[];
};

export type LetterGroup<T extends Entry> = { letter: string; entries: T[] };

/** Entries sorted and grouped by letter, A–Z first, OTHER_LETTER last; only letters with words. */
export const groupByLetter = <T extends Entry>(entries: readonly T[]): LetterGroup<T>[] => {
  const groups = new Map<string, T[]>();
  for (const entry of [...entries].sort((a, b) => compareWords(a.word, b.word))) {
    const letter = letterOf(entry.word);
    const group = groups.get(letter);
    if (group) group.push(entry);
    else groups.set(letter, [entry]);
  }
  return [...LETTERS, OTHER_LETTER].flatMap((letter) =>
    groups.has(letter) ? [{ entries: groups.get(letter)!, letter }] : [],
  );
};

/** The query folded and trimmed; empty below MIN_QUERY characters (no search yet). */
export const normalizeQuery = (query: string): string => {
  const q = fold(query.trim());
  return q.length >= MIN_QUERY ? q : "";
};

/** True when a folded query (normalizeQuery) is in the word or one of its meanings; an empty query matches all. */
export const matchesQuery = (entry: Pick<Entry, "meanings" | "word">, q: string): boolean =>
  !q || [entry.word, ...entry.meanings].some((text) => fold(text).includes(q));

/**
 * Text split into plain and marked parts for every match of a folded query (SPEC B7 `<mark>`). The parts are NFC,
 * the form `fold` keeps offsets for; `folded` saves folding the same text again.
 */
export const highlightParts = (
  raw: string,
  q: string,
  folded = fold(raw),
): { text: string; mark: boolean }[] => {
  const text = raw.normalize("NFC");
  if (!q) return [{ mark: false, text }];
  const parts: { text: string; mark: boolean }[] = [];
  let at = 0;
  for (let hit = folded.indexOf(q); hit !== -1; hit = folded.indexOf(q, hit + q.length)) {
    if (hit > at) parts.push({ mark: false, text: text.slice(at, hit) });
    parts.push({ mark: true, text: text.slice(hit, hit + q.length) });
    at = hit + q.length;
  }
  if (at < text.length) parts.push({ mark: false, text: text.slice(at) });
  return parts;
};

/**
 * Pills and search combine with AND; several pills with OR: an entry passes when it is in at least one picked
 * Thema (SPEC B7). `themen` are the slugs of the entry's other Themen.
 */
export const matchesPills = (themen: readonly string[], picked: readonly string[]): boolean =>
  !picked.length || picked.some((slug) => themen.includes(slug));

export type ThemaRef = { id: number; name: string; slug: string };
export type Overlap<T> = ThemaRef & { shared: T[] };

/**
 * Every other Thema with the words it shares with this one, most shared first, then by name. `themenOf` lists the
 * Themen of a word (this one included).
 */
export const overlaps = <T>(
  thisId: number,
  words: readonly T[],
  themenOf: (word: T) => readonly ThemaRef[],
): Overlap<T>[] => {
  const byId = new Map<number, Overlap<T>>();
  for (const word of words)
    for (const thema of themenOf(word)) {
      if (thema.id === thisId) continue;
      const o = byId.get(thema.id) ?? { ...thema, shared: [] };
      o.shared.push(word);
      byId.set(thema.id, o);
    }
  return [...byId.values()].sort(
    (a, b) => b.shared.length - a.shared.length || a.name.localeCompare(b.name, "de"),
  );
};

/** The filter pills: the PILLS_MAX largest overlaps with at least PILL_MIN_SHARED shared words (SPEC F). */
export const pillsOf = <T>(all: readonly Overlap<T>[]): Overlap<T>[] =>
  all.filter((o) => o.shared.length >= PILL_MIN_SHARED).slice(0, PILLS_MAX);

/**
 * Words ordered by views (most first; `views` maps a word id to its count), ties and words without views by
 * German order. Used for „Zum Einstieg“, the overview examples and the related-Thema examples.
 */
export const byViews = <T extends { id: number; word: string }>(
  words: readonly T[],
  views: ReadonlyMap<number, number>,
): T[] =>
  [...words].sort(
    (a, b) => (views.get(b.id) ?? 0) - (views.get(a.id) ?? 0) || compareWords(a.word, b.word),
  );

/**
 * „Zum Einstieg“ (SPEC B3, F, decided for H2): words with an example, most viewed first, at most EINSTIEG_MAX; empty
 * when fewer than EINSTIEG_MIN qualify (the block drops).
 */
export const pickEinstieg = <T extends { id: number; word: string; example?: string }>(
  words: readonly T[],
  views: ReadonlyMap<number, number>,
): T[] => {
  const picked = byViews(
    words.filter((w) => w.example),
    views,
  ).slice(0, EINSTIEG_MAX);
  return picked.length >= EINSTIEG_MIN ? picked : [];
};

/**
 * A Thema page is indexed from NOINDEX_BELOW words on (SPEC G) unless the CMS sets noindex. One rule for the robots
 * tag and the sitemap.
 */
export const isIndexable = (count: number, noindex?: boolean | null): boolean =>
  count >= NOINDEX_BELOW && !noindex;

/**
 * The robots value of a Thema page: undefined while indexable without CMS flags. A noindex page keeps a CMS
 * nofollow and follows otherwise.
 */
export const themaRobots = (
  count: number,
  meta?: { noindex?: boolean | null; nofollow?: boolean | null } | null,
): string | undefined => {
  if (isIndexable(count, meta?.noindex)) return meta?.nofollow ? "nofollow" : undefined;
  return `noindex, ${meta?.nofollow ? "nofollow" : "follow"}`;
};

/** „Alle 548 Wörter“: a German-grouped number. */
export const formatCount = (n: number): string => n.toLocaleString("de");
