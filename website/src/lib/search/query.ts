export const normalize = (text: string): string =>
  text.normalize("NFC").trim().toLocaleLowerCase("de");

/** ß and ss match each other: "abbeissen" finds "abbeißen" (SPEC §13, Index: normalization treats ß like ss). */
export const fold = (text: string): string => text.replaceAll("ß", "ss");

/** Letter runs of the normalized text; punctuation-only input gives []. */
export const terms = (text: string): string[] =>
  normalize(text)
    .split(/[^\p{L}]+/u)
    .filter(Boolean);
