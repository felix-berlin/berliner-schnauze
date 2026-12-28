import type { Reply, Story } from "@lib/story.ts";
import type { Comment } from "payload-app";

import { ttlBy } from "@services/cache.ts";
import { getPayloadClient } from "@services/payload.ts";
import { logRouteError } from "@utils/logError.ts";
import { idOf } from "payload-app/comments";

const toReply = (c: Comment): Reply => ({
  byOperator: Boolean(c.byOperator),
  createdAt: c.createdAt,
  id: String(c.id),
  ...(c.authorName?.trim() ? { name: c.authorName.trim() } : {}),
  text: c.text,
});

const toStory = (c: Comment, replies: Comment[] = []): Story => ({
  anders: c.downvotes ?? 0,
  ...(c.bezirk ? { bezirk: c.bezirk } : {}),
  createdAt: c.createdAt,
  id: String(c.id),
  jenau: c.upvotes ?? 0,
  ...(c.authorName?.trim() ? { name: c.authorName.trim() } : {}),
  replies: replies.filter((r) => idOf(r.parent) === c.id).map(toReply),
  text: c.text,
});

const STORIES_PAGE_SIZE = 20;

/** The published replies of the given stories in one read, oldest first. */
const loadReplies = async (stories: Comment[]): Promise<Comment[]> => {
  if (!stories.length) return [];
  try {
    return (
      await (
        await getPayloadClient()
      ).find({
        collection: "comments",
        depth: 0,
        pagination: false,
        sort: "createdAt",
        where: { parent: { in: stories.map((s) => s.id) }, status: { equals: "published" } },
      })
    ).docs;
  } catch (error) {
    // Replies are secondary: the stories still show without them (cached for a minute, then read again).
    logRouteError("stories replies", error);
    return [];
  }
};

const load = async (key: string) => {
  const [wordId, page] = key.split(":").map(Number) as [number, number];
  // Comment collections are login-only: default overrideAccess, own status filter, depth 0 (website/CLAUDE.md).
  const payload = await getPayloadClient();
  const where = {
    parent: { exists: false },
    status: { equals: "published" },
    word: { equals: wordId },
  } as const;
  const findFeatured = async () =>
    (
      await payload.find({
        collection: "comments",
        depth: 0,
        limit: 1,
        pagination: false, // no count query for one row
        where: { ...where, featured: { equals: true } },
      })
    ).docs[0];
  const newestFirst = { collection: "comments", depth: 0, sort: "-createdAt" } as const;

  // The featured story is shown apart from the list on every page, so it never repeats in `items`.
  if (page === 1) {
    // Both reads at once: one row more than a page, so the list still has a full page once the featured one is dropped.
    const [featured, list] = await Promise.all([
      findFeatured(),
      payload.find({ ...newestFirst, limit: STORIES_PAGE_SIZE + 1, where }),
    ]);
    const rows = list.docs.filter((c) => c.id !== featured?.id);
    const shown = rows.slice(0, STORIES_PAGE_SIZE);
    const replies = await loadReplies(featured ? [featured, ...shown] : shown);
    return {
      featured: featured ? toStory(featured, replies) : null,
      hasMore: list.totalDocs - (featured ? 1 : 0) > STORIES_PAGE_SIZE,
      items: shown.map((c) => toStory(c, replies)),
      page,
      total: list.totalDocs,
    };
  }
  // Later pages page through the list without the featured row, so the rows keep their place across pages.
  const featured = await findFeatured();
  const list = await payload.find({
    ...newestFirst,
    limit: STORIES_PAGE_SIZE,
    page,
    where: featured ? { ...where, id: { not_equals: featured.id } } : where,
  });
  const replies = await loadReplies(list.docs);
  return {
    featured: null,
    hasMore: list.hasNextPage,
    items: list.docs.map((c) => toStory(c, replies)),
    page,
    total: list.totalDocs + (featured ? 1 : 0),
  };
};

const MAX_KEYS = 500;
const memo = ttlBy(60_000, MAX_KEYS, load);

/**
 * One page (`STORIES_PAGE_SIZE`, 1-based) of the published top-level Jeschichten of a word, newest first and without
 * the featured one, which comes apart on page 1 only. `total` counts the featured one. The same for every visitor
 * (own reactions come from GET /api/stories/mine), so it is cached for a minute per word and page.
 */
export const fetchStories = async (wordId: number, page: number) => {
  const first = await memo(`${wordId}:1`);
  if (page === 1) return first;
  // Far-out pages would each fill a cache slot (MAX_KEYS) and push real words out: answer them empty, uncached.
  const lastPage = Math.max(
    1,
    Math.ceil((first.total - (first.featured ? 1 : 0)) / STORIES_PAGE_SIZE),
  );
  return page > lastPage
    ? { featured: null, hasMore: false, items: [], page, total: first.total }
    : memo(`${wordId}:${page}`);
};
