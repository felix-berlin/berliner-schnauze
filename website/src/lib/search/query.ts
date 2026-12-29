export const normalize = (text: string): string =>
  text.normalize("NFC").trim().toLocaleLowerCase("de");

/** ß and ss match each other: "abbeissen" finds "abbeißen" (SPEC §13, Index: normalization treats ß like ss). */
export const fold = (text: string): string => text.replaceAll("ß", "ss");

/** Articles, Hochdeutsch and Berlinerisch: "ein dummer Mensch" asks for "dummer Mensch". */
const ARTICLES = new Set(
  "der die das dem den des ein eine einem einen einer eines de det dit een eene eenen eener ne nen".split(
    " ",
  ),
);
export const isArticle = (term: string): boolean => ARTICLES.has(term);

/** Letter runs of the normalized text; punctuation-only input gives []. */
export const terms = (text: string): string[] =>
  normalize(text)
    .split(/[^\p{L}]+/u)
    .filter(Boolean);

/** From 3 words the query reads as a description: the meaning search is offered first (SPEC §8.2, §21.2). */
export const isDescription = (q: string): boolean => terms(q).length >= 3;
