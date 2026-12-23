import type { AlternativeKind } from "@utils/homeSearch.ts";

import { normalize } from "@lib/search/query.ts";

type AlternativeWord = { label: string; url?: string };
export type AlternativeGroup = { kind: AlternativeKind | null; words: AlternativeWord[] };

// Fixed order of the lines (v23 SPEC §A); entries without a kind come last.
const ORDER: (AlternativeKind | null)[] = ["spelling", "short", "family", null];

const LABEL: Record<AlternativeKind | "none", string> = {
  family: "Wortfamilie",
  none: "Auch:",
  short: "Kurzform",
  spelling: "Auch geschrieben",
};

type Ref = { berlinerisch: string; slug: string };

const slugsByRefs = new WeakMap<readonly Ref[], Map<string, string>>();

/** Slug by normalized headword, built once per refs array (every word page needs it, over all ~6000 words). */
export const slugIndex = (refs: readonly Ref[]): Map<string, string> => {
  let index = slugsByRefs.get(refs);
  if (!index)
    slugsByRefs.set(refs, (index = new Map(refs.map((r) => [normalize(r.berlinerisch), r.slug]))));
  return index;
};

/**
 * The alternative words of a word, grouped by kind (v23 SPEC §A). A word is a link only when it has an entry of its
 * own, and never when it is the page's own headword (no jump to the same page).
 */
export const buildAlternatives = (
  rows:
    | readonly { alternativeWord?: string | null; kind?: AlternativeKind | null }[]
    | null
    | undefined,
  refs: readonly Ref[],
  own: Ref,
): AlternativeGroup[] => {
  const bySlug = slugIndex(refs);
  return ORDER.flatMap((kind) => {
    const seen = new Set<string>();
    const words = (rows ?? []).flatMap((row): AlternativeWord[] => {
      const label = row.alternativeWord?.trim();
      if (!label || (row.kind ?? null) !== kind || seen.has(normalize(label))) return [];
      seen.add(normalize(label));
      const slug = bySlug.get(normalize(label));
      const own_ = normalize(label) === normalize(own.berlinerisch) || slug === own.slug;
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
  const needle = normalize(q);
  if (!needle || normalize(entry.wordProperties.berlinerisch).includes(needle)) return undefined;
  const hit = entry.alternatives?.find((a) => normalize(a.word).includes(needle));
  return hit && { label: VIA[hit.kind ?? "none"], word: hit.word };
};
