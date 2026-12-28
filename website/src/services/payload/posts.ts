import type { Media, Post } from "payload-app";

import { ttl } from "@services/cache.ts";
import { getPayloadClient, siteDocs } from "@services/payload.ts";
import { type SiteMedia, toSiteMedia } from "@services/payload/words.ts";
import { decorateLink } from "@utils/article.ts";
import {
  type DefaultTypedEditorState,
  lexicalToHtml,
  sponsoredLink,
} from "payload-app/lexical-html";

/** A run of article html, or an image the article renders as a `<Picture>`. */
export type ArticleBlock = string | SiteMedia;

/** A post as the site renders it: the Payload doc, its rich text as article blocks and the reading time. */
export type SitePost = Pick<
  Post,
  | "contentModifiedAt"
  | "excerpt"
  | "id"
  | "meta"
  | "publishedAt"
  | "teaserIpa"
  | "teaserZitat"
  | "title"
> & {
  blocks: ArticleBlock[];
  featuredImage: SiteMedia | null;
  readingTime: number;
  slug: string;
};

type Node = DefaultTypedEditorState["root"]["children"][number];

const html = (state: DefaultTypedEditorState, children: Node[]) =>
  lexicalToHtml(
    { root: { ...state.root, children } },
    {
      converters: {
        // Affiliate label and word links are set per link node here, once per cached post (magazin SPEC F).
        link: (args) =>
          decorateLink(
            (sponsoredLink as (a: typeof args) => string)(args),
            !!(args.node.fields as { sponsored?: unknown }).sponsored,
          ),
        // A Lexical quote holds inline children; the article styles the paragraphs inside the blockquote.
        quote: ({ node, nodesToHTML }) =>
          `<blockquote><p>${nodesToHTML({ nodes: node.children }).join("")}</p></blockquote>`,
      },
    },
  );

/**
 * Stored rich text as blocks: one html block per top-level node, an image as its own block. Per node, so the article
 * can place a margin note next to the paragraph that cites it (magazin SPEC E „Randspalte“).
 */
export const toPostBlocks = (content: Post["content"] | undefined): ArticleBlock[] => {
  const state = content as DefaultTypedEditorState | null | undefined;
  const nodes = state?.root?.children;
  if (!state || !nodes) return [];

  return nodes.flatMap((node, index): ArticleBlock[] => {
    // The imported posts repeat their title as an h1; the page already sets it.
    if (index === 0 && node.type === "heading" && (node as { tag?: unknown }).tag === "h1")
      return [];
    if (node.type !== "upload") return [html(state, [node])];
    const media = toSiteMedia(node.value as Media | number);
    return media?.mimeType?.startsWith("image") ? [media] : [];
  });
};

const WORDS_PER_MINUTE = 200;

/** Minutes to read the text blocks: 200 words a minute, rounded up, at least 1. */
export const readingTime = (blocks: ArticleBlock[]): number => {
  const text = blocks
    .filter((b) => typeof b === "string")
    .join(" ")
    .replace(/<[^>]*>/g, " ");
  return Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE));
};

/** A post as a draft may be stored: strictDraftTypes types its required fields optional. */
type StoredPost = Omit<Post, "createdAt" | "title" | "updatedAt"> &
  Partial<Pick<Post, "createdAt" | "title" | "updatedAt">>;

/** A stored post as a SitePost, or undefined when it lacks its slug or title (a draft may). */
const toSitePost = ({
  content,
  contentModifiedAt,
  excerpt,
  featuredImage,
  id,
  meta,
  publishedAt,
  slug,
  teaserIpa,
  teaserZitat,
  title,
}: StoredPost): SitePost | undefined => {
  if (!slug || !title) return undefined;
  const blocks = toPostBlocks(content);
  return {
    blocks,
    contentModifiedAt,
    excerpt,
    featuredImage: toSiteMedia(featuredImage),
    id,
    meta,
    publishedAt,
    readingTime: readingTime(blocks),
    slug,
    teaserIpa,
    teaserZitat,
    title,
  };
};

const POST_LINK = /<a\b[^>]*\shref="\/magazin\/([^"/?#]+)[^"]*"[^>]*>([\s\S]*?)<\/a>/g;

/**
 * The posts link each other before all of them are published: such a link is plain text until its target is public.
 * shortcut: a link to the old slug of a renamed post loses its link too, check the redirects when that happens.
 */
const unlinkUnpublished = (posts: SitePost[]): SitePost[] => {
  const slugs = new Set(posts.map((p) => p.slug));
  return posts.map((post) => ({
    ...post,
    blocks: post.blocks.map((block) =>
      typeof block === "string"
        ? block.replace(POST_LINK, (link, slug: string, text: string) =>
            slugs.has(slug) ? link : text,
          )
        : block,
    ),
  }));
};

const loadPosts = async (): Promise<SitePost[]> => {
  const { docs } = await (
    await getPayloadClient()
  ).find({
    collection: "posts",
    depth: 1,
    pagination: false,
    sort: "-publishedAt",
    ...siteDocs(),
  });
  return unlinkUnpublished(docs.flatMap((doc) => toSitePost(doc) ?? []));
};

/** The latest version of a post, draft included, for the editor's preview (never cached). */
export const fetchDraftPost = async (id: number): Promise<SitePost | undefined> => {
  const doc = await (
    await getPayloadClient()
  ).findByID({ collection: "posts", depth: 1, disableErrors: true, draft: true, id });
  return doc ? toSitePost(doc) : undefined;
};

export const fetchAllPosts = ttl(60_000, loadPosts);
