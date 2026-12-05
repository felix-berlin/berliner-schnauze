import type { WordPageModel } from "@services/payload/wordPage.ts";

import { countLetters, GERMAN_LETTER_FREQ } from "@utils/wordHelper.ts";
import { isVowelChar, LETTER_RE } from "payload-app/word-derived";

/** One analysis row (SPEC §11): a label and a plain text, a list of links or compound parts. A row with none is never built. */
export type AnalysisRow = {
  label: string;
  links?: { label: string; url: string }[];
  /** The parts of a compound word, joined by "+" (v23 SPEC §D); a part with a page is a link. */
  parts?: DecompositionPart[];
  text?: string;
};

export type DecompositionPart = { text: string; url?: string };

const MIN_PART_LETTERS = 3;

/**
 * The row "Zusammengesetzt aus" (v23 SPEC §D): at least 2 parts, each with at least 3 letters and each a known word
 * (`isKnown`: null for an unknown one, `{ url }` for a part with its own entry), else null. A noun's parts are capitalized.
 */
export const decompositionRow = (
  parts: readonly string[],
  isKnown: (part: string) => { url?: string } | null,
  isNoun: boolean,
): { label: "Zusammengesetzt aus"; parts: DecompositionPart[] } | null => {
  if (parts.length < 2) return null;
  const hits = parts.map((p) => (p.length >= MIN_PART_LETTERS ? isKnown(p) : null));
  if (hits.some((hit) => !hit)) return null;
  return {
    label: "Zusammengesetzt aus",
    parts: parts.map((p, i) =>
      Object.assign(
        { text: isNoun ? p.charAt(0).toLocaleUpperCase("de") + p.slice(1) : p },
        hits[i]?.url ? { url: hits[i].url } : {},
      ),
    ),
  };
};

export const GENUS: Record<string, string> = { das: "neutral", der: "maskulin", die: "feminin" };

const rows = (candidates: AnalysisRow[]): AnalysisRow[] =>
  candidates.filter((r) => r.text || r.links?.length || r.parts?.length);

/**
 * "Form und Klang" (wortseite-v22 SPEC §7): only what the head does not show already. Wortart, Genus, Plural,
 * Silben and Lautschrift stand in the grammar line, so they never appear here. No rows, no section.
 */
export const formKlangRows = ({
  decomposition,
  grammar,
  rhymes,
  stress,
}: Pick<WordPageModel, "decomposition" | "grammar" | "rhymes" | "stress">): AnalysisRow[] =>
  rows([
    { label: "Verkleinerung", ...(grammar.diminutive && { links: [grammar.diminutive] }) },
    { label: "Betonung", ...(stress && { text: stress }) },
    { label: "Reimt sich auf", ...(rhymes.length > 0 && { links: rhymes }) },
    // TODO(v23): the SPEC does not place the row inside "Form und Klang"; it comes last.
    {
      label: "Zusammengesetzt aus",
      ...(decomposition?.length && { parts: decomposition }),
    },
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
