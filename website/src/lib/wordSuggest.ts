import { getWordDb, searchWords } from "@services/wordSearchDb.ts";

export type WordSuggestion = { label: string; meaning: string; slug: string };

/** Dictionary words matching `term` for the "Wort verknüpfen" picker, from the same index as the word search. */
export const suggestWords = async (
  term: string,
  exclude: string,
  limit = 6,
): Promise<WordSuggestion[]> => {
  const { db } = await getWordDb();
  return searchWords(db, term)
    .map(({ entry: { slug, wordProperties } }) => ({
      label: wordProperties.berlinerisch,
      meaning: wordProperties.translations[0] ?? "",
      slug,
    }))
    .filter((s) => s.label && s.slug !== exclude)
    .slice(0, limit);
};
