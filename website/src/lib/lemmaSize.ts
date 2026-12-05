export type LemmaLayout = {
  /** A phrase: the part before the first comma (comma included) and the rest. */
  idiom?: { head: string; rest: string };
  size: "l" | "m" | "s" | "xs";
};

const SHY = "­";
const XS_MAX = 12;
const S_MAX = 20;
const M_MAX = 36;

/**
 * Size step of the headword by its length (v23 SPEC §C): up to 12 characters `xs`, 13 to 20 `s`, 21 to 36 `m`.
 * A lemma longer than 36 characters with a comma is a phrase (`l`), split at the first comma; a long word without
 * a comma stays `m` and breaks by hyphenation.
 */
export const lemmaLayout = (lemma: string): LemmaLayout => {
  const { length } = lemma;
  const comma = lemma.indexOf(",");
  if (length > M_MAX && comma !== -1)
    return {
      idiom: { head: lemma.slice(0, comma + 1), rest: lemma.slice(comma + 1).trim() },
      size: "l",
    };
  if (length <= XS_MAX) return { size: "xs" };
  if (length <= S_MAX) return { size: "s" };
  return { size: "m" };
};

/**
 * The word with soft hyphens at the boundaries of its stored decomposition (`derived.decomposition`, lowercase parts);
 * unchanged when there is none or the parts do not add up to the word.
 */
export const softHyphenate = (
  word: string,
  parts: readonly string[] | null | undefined,
): string => {
  if (!parts || parts.length < 2 || parts.join("") !== word.toLowerCase()) return word;
  let at = 0;
  return parts
    .map((part) => {
      const piece = word.slice(at, at + part.length);
      at += part.length;
      return piece;
    })
    .join(SHY);
};
