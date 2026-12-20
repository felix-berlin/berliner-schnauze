import type { Theman } from "payload-app";

import {
  byViews,
  type Entry,
  groupByLetter,
  type LetterGroup,
  overlaps,
  pickEinstieg,
  pillsOf,
  RELATED_EXAMPLES,
  RELATED_MAX,
  themaRobots,
} from "@lib/themen.ts";
import { coverUrl, disclosureFor, isWebUrl, pickBooks } from "@lib/wordBook.ts";
import { ttl } from "@services/cache.ts";
import { getPayloadClient, siteRead } from "@services/payload.ts";
import { fetchAffiliateData } from "@services/payload/site.ts";
import { fetchAllWords, type SiteWord } from "@services/payload/words.ts";
import { reportError } from "@utils/reportError.ts";
import { trending } from "payload-app/word-stats";

/** A thema as the site renders it: the Payload doc with a slug and the number of public words in it. */
export type SiteThema = Pick<
  Theman,
  "description" | "h1" | "id" | "meta" | "name" | "typischerSatz"
> & {
  count: number;
  slug: string;
};

/** Themen with a slug, German-sorted by name, each with the number of public words in it. */
const loadThemen = async (): Promise<SiteThema[]> => {
  const payload = await getPayloadClient();
  const [{ docs }, words] = await Promise.all([
    payload.find({ collection: "themen", depth: 1, pagination: false, ...siteRead() }),
    fetchAllWords(),
  ]);
  const counts = new Map<number, number>();
  for (const word of words)
    for (const { id } of word.themen) counts.set(id, (counts.get(id) ?? 0) + 1);

  return docs
    .flatMap(({ description, h1, id, meta, name, slug, typischerSatz }) =>
      slug
        ? [{ count: counts.get(id) ?? 0, description, h1, id, meta, name, slug, typischerSatz }]
        : [],
    )
    .sort((a, b) => a.name.localeCompare(b.name, "de"));
};

export const fetchAllThemen = ttl(60_000, loadThemen);

/** Days of views behind „Zum Einstieg“ and the example words (decided for SPEC H2). */
export const VIEW_DAYS = 365;

/**
 * Views per published word over the last VIEW_DAYS days (word id → views). Visitor data, not CMS data, so an edit
 * does not reload it. A failed load is not cached: the memo keeps the last good map (or retries on the next call).
 */
const loadWordViews = ttl(
  60 * 60_000,
  async (): Promise<Map<number, number>> => {
    const payload = await getPayloadClient();
    const ranked = await trending(payload, {
      days: VIEW_DAYS,
      limit: Number.POSITIVE_INFINITY,
      type: "viewed",
    });
    return new Map(ranked.map((r) => [r.word, r.views]));
  },
  { external: true },
);

/** fetchWordViews, empty when the stats are unavailable (the lists then fall back to German order). */
export const fetchWordViews = (): Promise<Map<number, number>> =>
  loadWordViews().catch((error: unknown) => {
    reportError(error, "themen word views");
    return new Map();
  });

/** A word in a Thema's A–Z list. `auch`: slugs of the filter-pill Themen it is also in. */
export type ThemaEntry = Entry & { auch: string[]; example?: string; id: number };

const toEntry = (word: SiteWord): ThemaEntry => ({
  auch: [],
  ...(word.examples[0]?.example && { example: word.examples[0].example }),
  id: word.id,
  meanings: (word.translations ?? []).flatMap((t) => (t.translation ? [t.translation] : [])),
  slug: word.slug,
  word: word.berlinerisch,
});

export type ThemaBook = {
  badge?: string;
  cover?: string;
  description?: string;
  title: string;
  url: string;
};

export type ThemaPageModel = {
  books: ThemaBook[];
  /** One platform line per platform of the books (Amazon: „Als Amazon-Partner …“), from the CMS `disclaimers`. */
  disclosures: string[];
  einstieg: ThemaEntry[];
  groups: LetterGroup<ThemaEntry>[];
  /** The robots value (SPEC G, H7): undefined for an indexable page without CMS flags. */
  robots?: string;
  pills: { count: number; name: string; slug: string }[];
  related: { count: number; examples: string[]; name: string; slug: string }[];
  thema: SiteThema;
  title: string;
  total: number;
};

/** Everything the Thema page shows (SPEC B, F); undefined for an unknown slug or a Thema without words (404). */
export const fetchThemaPage = async (slug: string): Promise<ThemaPageModel | undefined> => {
  const [themen, words, views, affiliate] = await Promise.all([
    fetchAllThemen(),
    fetchAllWords(),
    fetchWordViews(),
    fetchAffiliateData().catch((error: unknown) => {
      reportError(error, "themen affiliate");
      return { books: [], disclaimers: [] };
    }),
  ]);
  const thema = themen.find((t) => t.slug === slug);
  const inThema = thema ? words.filter((w) => w.themen.some((t) => t.id === thema.id)) : [];
  if (!thema || !inThema.length) return undefined;

  const entries = new Map(inThema.map((w) => [w.id, toEntry(w)]));
  // A Thema without a slug has no page to link to.
  const all = overlaps(thema.id, inThema, (w) =>
    w.themen.flatMap(({ id, name, slug }) => (slug ? [{ id, name, slug }] : [])),
  );
  const pills = pillsOf(all);
  for (const pill of pills) for (const w of pill.shared) entries.get(w.id)!.auch.push(pill.slug);

  const books = pickBooks(affiliate.books, thema.id);
  const robots = themaRobots(inThema.length, thema.meta);
  return {
    books: books.map((b) => ({
      title: b.title,
      url: b.href,
      ...(b.badge && { badge: b.badge }),
      ...(b.description && { description: b.description }),
      // A free-text imageUrl that is no web URL („cover.jpg“) would make <Image> throw: placeholder instead.
      ...(isWebUrl(b.imageUrl) && { cover: coverUrl(b.imageUrl) }),
    })),
    disclosures: [
      ...new Set(books.flatMap((b) => disclosureFor(b.href, affiliate.disclaimers) ?? [])),
    ],
    einstieg: pickEinstieg([...entries.values()], views),
    groups: groupByLetter([...entries.values()]),
    ...(robots && { robots }),
    pills: pills.map(({ name, shared, slug }) => ({ count: shared.length, name, slug })),
    related: all.slice(0, RELATED_MAX).map(({ name, shared, slug }) => ({
      count: shared.length,
      examples: byViews(
        shared.map((w) => entries.get(w.id)!),
        views,
      )
        .slice(0, RELATED_EXAMPLES)
        .map((e) => e.word),
      name,
      slug,
    })),
    thema,
    title: thema.h1?.trim() || thema.name,
    total: inThema.length,
  };
};

export type OverviewThema = Pick<SiteThema, "count" | "name" | "slug"> & { examples: string[] };

/**
 * The overview rows (SPEC C): Themen with words, by name, each with three example words: the first three of its
 * „Zum Einstieg“ choice (decided for H3), else its most viewed words.
 */
export const fetchThemenOverview = async (): Promise<OverviewThema[]> => {
  const [themen, words, views] = await Promise.all([
    fetchAllThemen(),
    fetchAllWords(),
    fetchWordViews(),
  ]);
  const byThema = new Map<number, ThemaEntry[]>();
  for (const word of words) {
    const entry = toEntry(word);
    for (const { id } of word.themen) {
      const list = byThema.get(id);
      if (list) list.push(entry);
      else byThema.set(id, [entry]);
    }
  }
  return themen
    .filter((t) => t.count > 0)
    .map(({ count, id, name, slug }) => {
      const entries = byThema.get(id) ?? [];
      const einstieg = pickEinstieg(entries, views);
      return {
        count,
        examples: (einstieg.length ? einstieg : byViews(entries, views))
          .slice(0, 3)
          .map((e) => e.word),
        name,
        slug,
      };
    });
};
