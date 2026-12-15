import type { ArticleBlock, SitePost } from "@services/payload/posts.ts";
import type { SiteWord } from "@services/payload/words.ts";

import { fetchWordBySlug, translationTexts } from "@services/payload/words.ts";
import { processArticleBlocks } from "@utils/article.ts";

/** A word of a post as the magazin shows it: link, name and first translation. */
export type PostWord = { slug: string; translation?: string; word: string };

export const toPostWord = (word: SiteWord): PostWord => {
  const [translation] = translationTexts(word);
  return { slug: word.slug, word: word.berlinerisch, ...(translation && { translation }) };
};

/** SPEC D „Zustände“: the overview by number of posts. */
export const overviewState = (count: number): "eins" | "leer" | "viele" =>
  count === 0 ? "leer" : count === 1 ? "eins" : "viele";

/** The meta line after the date (SPEC D/E, commas, no middle dots): "7 Minuten", on the article "7 Minuten, 13 Quellen". */
export const metaTail = (minutes: number, sources?: number): string =>
  [
    `${minutes} ${minutes === 1 ? "Minute" : "Minuten"}`,
    ...(sources ? [`${sources} ${sources === 1 ? "Quelle" : "Quellen"}`] : []),
  ].join(", ");

/**
 * The keyword of the stand-in plate (SPEC C): the first linked word of the post (SPEC H), else the first word of the title.
 * TODO(magazin): SPEC H names an optional keyword field on posts; it needs a migration and is not built yet.
 */
export const plateKeyword = (post: Pick<SitePost, "title">, words: PostWord[]): string =>
  words[0]?.word ?? post.title.split(/[\s:,?!]+/)[0] ?? post.title;

// Each missing slug is logged once per process, not on every render of every page that lists the post.
const warned = new Set<string>();

/** The published words a post links to, first mention first; links to missing or unpublished words drop. */
export const postWords = async (slugs: string[]): Promise<PostWord[]> => {
  const found = await Promise.all(slugs.map((slug) => fetchWordBySlug(slug)));
  const missing = slugs.filter((slug, i) => !found[i] && !warned.has(slug));
  // The body still links them, so an editor needs to know (the link leads to a 404).
  if (missing.length) {
    missing.forEach((slug) => warned.add(slug));
    console.warn(`[magazin] word links without a published word: ${missing.join(", ")}`);
  }
  return found.flatMap((w) => (w ? [toPostWord(w)] : []));
};

// The blocks array is the cached one (fetchAllPosts TTL): parse a post's word links once per cache round.
const slugsOf = new WeakMap<ArticleBlock[], string[]>();
const wordSlugsOf = (blocks: ArticleBlock[]): string[] => {
  let slugs = slugsOf.get(blocks);
  if (!slugs) slugsOf.set(blocks, (slugs = processArticleBlocks(blocks).wordSlugs));
  return slugs;
};

/** A post as the lists show it: its words and the stand-in plate keyword. */
export const postCard = async (post: SitePost) => {
  const words = await postWords(wordSlugsOf(post.blocks));
  return { keyword: plateKeyword(post, words), post, words };
};
