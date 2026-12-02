import type { WordPageModel } from "@services/payload/wordPage.ts";

import { GENUS } from "@lib/wordAnalysis.ts";
import { posBadge, resolvePos } from "@utils/wordPos.ts";

/** Augenbraue above the word (wortseite-v22 SPEC §4.0): a link and a detail in plain text. */
export type Eyebrow = { detail: string; href: string; label: string; variant: "trend" | "wotd" };

/**
 * At most one status, word of the day first, then "Gerade beliebt", then "Im Aufwind" (SPEC §4.0, §19.5).
 * TODO(wortseite): the word page model has no "Im Aufwind" data yet (only rank and views of the top 10); `rising`
 * stays unset until it does.
 */
export const eyebrow = ({
  rising,
  trend,
  wotd,
}: {
  rising?: { percent: number };
  trend?: { rank: number };
  wotd?: { date: string };
}): Eyebrow | undefined => {
  if (wotd)
    return { detail: "heute", href: "/#wort-des-tages", label: "Wort des Tages", variant: "wotd" };
  if (trend)
    return {
      detail: `Platz ${trend.rank}`,
      href: "/wort",
      label: "Gerade beliebt",
      variant: "trend",
    };
  if (rising)
    return { detail: `+${rising.percent} %`, href: "/wort", label: "Im Aufwind", variant: "trend" };
  return undefined;
};

/** One part of the grammar line: plain text, or a muted label with a strong value ("Plural Schrippen"). */
export type GrammarPart = { label?: string; text: string };

/**
 * Grammatikzeile after syllables and IPA (SPEC §4.2): "Substantiv, feminin", "Plural Schrippen", "Berolinismus".
 * The genus is a word (the article already stands at the headword); a missing part is dropped with its separator.
 */
export const grammarLine = ({
  grammar,
  word,
}: Pick<WordPageModel, "grammar" | "word">): GrammarPart[] => {
  const pos = resolvePos(word.wordTypes[0]?.name, word.derived.nlpTags);
  const genus = word.article ? GENUS[word.article.toLowerCase()] : undefined;
  const kind = [pos && posBadge(pos.pos, pos.auto).text, genus].filter(Boolean).join(", ");
  return [
    ...(kind ? [{ text: kind }] : []),
    ...(grammar.plural ? [{ label: "Plural", text: grammar.plural }] : []),
    ...(word.berolinismus ? [{ text: "Berolinismus" }] : []),
  ];
};
