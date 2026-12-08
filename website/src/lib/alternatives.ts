import type { AlternativeKind } from "@utils/homeSearch.ts";

export type AlternativeWord = { label: string; url?: string };
export type AlternativeGroup = { kind: AlternativeKind | null; words: AlternativeWord[] };

// Fixed order of the lines (v23 SPEC §A); entries without a kind come last.
const ORDER: (AlternativeKind | null)[] = ["spelling", "short", "family", null];

const LABEL: Record<AlternativeKind | "none", string> = {
  family: "Wortfamilie",
  none: "Auch:",
  short: "Kurzform",
  spelling: "Auch geschrieben",
};

const fold = (s: string) => s.trim().toLocaleLowerCase("de");

/**
 * The alternative words of a word, grouped by kind (v23 SPEC §A). A word is a link only when it has an entry of its
 * own, and never when it is the page's own headword (no jump to the same page).
 */
export const buildAlternatives = (
  rows:
    | readonly { alternativeWord?: string | null; kind?: AlternativeKind | null }[]
    | null
    | undefined,
  refs: readonly { berlinerisch: string; slug: string }[],
  own: { berlinerisch: string; slug: string },
): AlternativeGroup[] => {
  const bySlug = new Map(refs.map((r) => [fold(r.berlinerisch), r.slug]));
  return ORDER.flatMap((kind) => {
    const seen = new Set<string>();
    const words = (rows ?? []).flatMap((row): AlternativeWord[] => {
      const label = row.alternativeWord?.trim();
      if (!label || (row.kind ?? null) !== kind || seen.has(fold(label))) return [];
      seen.add(fold(label));
      const slug = bySlug.get(fold(label));
      const own_ = fold(label) === fold(own.berlinerisch) || slug === own.slug;
      return [slug && !own_ ? { label, url: `/wort/${slug}` } : { label }];
    });
    return words.length ? [{ kind, words }] : [];
  });
};

/** The `<dl>` lines: label plus words, in the order of `groups`. */
export const alternativeLines = (groups: readonly AlternativeGroup[]) =>
  groups.map((g) => ({ label: LABEL[g.kind ?? "none"], words: g.words }));

const VIA: Record<AlternativeKind | "none", string> = {
  family: "Gefunden über die Wortfamilie:",
  none: "Gefunden über",
  short: "Gefunden über die Kurzform",
  spelling: "Gefunden über die Schreibweise",
};

/**
 * The line under the translations of a hit that only an alternative word matched (v23 SPEC §A, "Suchtreffer"), or
 * undefined when the headword matches itself or no alternative word does.
 */
export const foundVia = (
  entry: {
    alternatives?: { kind: AlternativeKind | null; word: string }[];
    wordProperties: { berlinerisch: string };
  },
  q: string,
): { label: string; word: string } | undefined => {
  const needle = fold(q);
  if (!needle || fold(entry.wordProperties.berlinerisch).includes(needle)) return undefined;
  const hit = entry.alternatives?.find((a) => fold(a.word).includes(needle));
  return hit && { label: VIA[hit.kind ?? "none"], word: hit.word };
};
