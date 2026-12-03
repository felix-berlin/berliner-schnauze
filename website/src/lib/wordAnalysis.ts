import type { WordPageModel } from "@services/payload/wordPage.ts";

import { countLetters, GERMAN_LETTER_FREQ } from "@utils/wordHelper.ts";
import { isVowelChar, LETTER_RE } from "payload-app/word-derived";

/** One analysis row (SPEC §11): a label and a plain text or a list of links. A row with neither is never built. */
export type AnalysisRow = {
  label: string;
  links?: { label: string; url: string }[];
  text?: string;
};

export const GENUS: Record<string, string> = { das: "neutral", der: "maskulin", die: "feminin" };

const rows = (candidates: AnalysisRow[]): AnalysisRow[] =>
  candidates.filter((r) => r.text || r.links?.length);

/**
 * "Form und Klang" (wortseite-v22 SPEC §7): only what the head does not show already. Wortart, Genus, Plural,
 * Silben and Lautschrift stand in the grammar line, so they never appear here. No rows, no section.
 */
export const formKlangRows = ({
  grammar,
  rhymes,
  stress,
}: Pick<WordPageModel, "grammar" | "rhymes" | "stress">): AnalysisRow[] =>
  rows([
    { label: "Verkleinerung", ...(grammar.diminutive && { links: [grammar.diminutive] }) },
    { label: "Betonung", ...(stress && { text: stress }) },
    { label: "Reimt sich auf", ...(rhymes.length > 0 && { links: rhymes }) },
  ]);

/** SPEC §11: one dot is 2 % frequency in German; a letter without a known frequency keeps one dot. */
const DOT_PERCENT = 2;

/** One condition for the "Form und Klang" section and its sidebar entry, so they never disagree. */
export const hasFormKlang = (model: Parameters<typeof formKlangRows>[0]): boolean =>
  formKlangRows(model).length > 0;

export const numbers = ({ syllables, word }: WordPageModel) => {
  const letters = word.berlinerisch.split("").filter((ch) => LETTER_RE.test(ch));
  const { consonants, vowels } = countLetters(word.berlinerisch);
  return {
    columns: letters.map((ch) => ({
      ch,
      dots: Math.max(1, Math.round((GERMAN_LETTER_FREQ[ch.toLowerCase()] ?? 0) / DOT_PERCENT)),
      vowel: isVowelChar(ch.toLowerCase()),
    })),
    figures: [
      { label: "Buchstaben", value: letters.length },
      { label: "Silben", value: syllables.length },
      { label: "Vokale", value: vowels },
      { label: "Konsonanten", value: consonants },
    ],
  };
};
