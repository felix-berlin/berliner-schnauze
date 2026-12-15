import type { SitePost } from "@services/payload/posts.ts";
import type { SiteWord } from "@services/payload/words.ts";

import { fetchWordBySlug, translationTexts } from "@services/payload/words.ts";

/** A word of a post as the magazin shows it: link, name and first translation. */
export type PostWord = { slug: string; translation?: string; word: string };

export const toPostWord = (word: SiteWord): PostWord => ({
  slug: word.slug,
  word: word.berlinerisch,
  ...(translationTexts(word)[0] && { translation: translationTexts(word)[0] }),
});

/** SPEC D „Zustände“: the overview by number of posts. */
export const overviewState = (count: number): "eins" | "leer" | "viele" =>
  count === 0 ? "leer" : count === 1 ? "eins" : "viele";

/** The meta line after the date (SPEC D/E, commas, no middle dots): ", 7 Minuten" plus ", 13 Quellen" on the article. */
export const metaTail = (minutes: number, sources?: number): string =>
  [
    `${minutes} ${minutes === 1 ? "Minute" : "Minuten"}`,
    ...(sources ? [`${sources} ${sources === 1 ? "Quelle" : "Quellen"}`] : []),
  ].join(", ");

/**
 * The keyword of the stand-in plate (SPEC C): the first word of the post, else the first word of the title.
 * TODO(magazin): SPEC H names an optional keyword field on posts; it needs a migration and is not built yet.
 */
export const plateKeyword = (post: Pick<SitePost, "title">, words: PostWord[]): string =>
  words[0]?.word ?? post.title.split(/[\s:,?!]+/)[0] ?? post.title;

/** The published words a post links to, first mention first; links to missing or unpublished words drop. */
export const postWords = async (slugs: string[]): Promise<PostWord[]> =>
  (await Promise.all(slugs.map((slug) => fetchWordBySlug(slug)))).flatMap((w) =>
    w ? [toPostWord(w)] : [],
  );
