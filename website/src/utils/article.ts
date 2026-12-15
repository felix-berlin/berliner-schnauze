import type { ArticleBlock } from "@services/payload/posts.ts";

import { PAYLOAD_SERVER_URL } from "astro:env/server";

export interface TocEntry {
  id: string;
  text: string;
}

/** One entry of the „Quellen“ list; `n` is its footnote number, the target is `#q<n>`. */
export interface ArticleSource {
  /** The entry as html, links already prepared (affiliate label). */
  html: string;
  /** The first link of the entry, if any: the margin note links the name to it. */
  href?: string;
  n: number;
  /** The source name for the margin note: the entry text without bare URL links. */
  name: string;
  sponsored: boolean;
}

/** A body block and the footnote numbers it cites, in order: the desktop margin note of that block. */
export interface ArticlePart {
  block: ArticleBlock;
  notes: number[];
}

export interface ProcessedArticle {
  hasAffiliateLinks: boolean;
  parts: ArticlePart[];
  sources: ArticleSource[];
  toc: TocEntry[];
  /** Slugs of the words the body links to, first mention first (SPEC I.1: collected from the word links). */
  wordSlugs: string[];
}

// The „Werbelink (Affiliate)“ checkbox of a Payload link renders as rel="sponsored"
// (payload/src/lib/lexicalHtml.ts; content imported from WordPress kept Gutenberg's rel).
const SPONSORED = /\brel="[^"]*\bsponsored\b[^"]*"/i;
const ANCHOR = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;

// Links imported from WordPress were absolute against the old CMS origin, links an editor sets in Payload against
// whatever the admin runs on. Stripping both turns them into root-relative links that resolve against
// the domain actually serving the page (dev or prod).
const cmsOrigins = [
  ...new Set([
    "https://cms.berliner-schnauze.wtf",
    PAYLOAD_SERVER_URL && new URL(PAYLOAD_SERVER_URL).origin,
  ]),
].filter((origin): origin is string => !!origin);
const rewriteCmsLinks = (html: string): string =>
  cmsOrigins.reduce((out, origin) => out.replaceAll(`href="${origin}`, 'href="'), html);

// Reduce heading markup to plain text for TOC labels + slugs. The strip is
// applied in a fixpoint loop so nested/crafted tags can't reconstruct after a
// single pass, then any residual angle bracket is removed — the result can
// never carry an HTML element (CodeQL js/incomplete-multi-character-sanitization).
export const stripTags = (html: string): string => {
  let text = html;
  let previous: string;
  do {
    previous = text;
    text = text.replace(/<[^>]*>/g, "");
  } while (text !== previous);
  return text.replace(/[<>]/g, "").trim();
};

/**
 * Slug for heading anchors. German-aware (umlauts → ae/oe/ue, ß → ss)
 * so the fragment ids stay ASCII and readable.
 */
export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// lucide external-link, 12px (SPEC F: the „extern“ symbol after an affiliate link)
const EXTERNAL_ICON =
  '<svg class="external" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';
export const AD_TAG = '<span class="ad-tag">Anzeige</span>';

/** SPEC F: an affiliate link opens in a new tab, carries rel="sponsored nofollow", the symbol and the „Anzeige“ label. */
const prepareAffiliateLinks = (html: string): string =>
  html.replace(ANCHOR, (match, attrs: string, inner: string) => {
    if (!SPONSORED.test(attrs)) return match;
    const rest = attrs.replace(/\s(?:rel|target|aria-describedby)="[^"]*"/gi, "");
    return `<a${rest} rel="sponsored nofollow" target="_blank" aria-describedby="anzeige">${inner}${EXTERNAL_ICON}</a>${AD_TAG}`;
  });

// A word page link: root-relative (Payload internal link, docPath) or absolute against the site.
const WORD_LINK =
  /<a\b([^>]*?)\shref="(?:https?:\/\/(?:www\.)?berliner-schnauze\.wtf)?\/wort\/([a-z0-9%-]+)\/?"([^>]*)>/gi;

// A footnote reference as stored today: a link to #quelle-N (text „[N]“), possibly already inside a <sup>.
const FOOTNOTE = /(?:<sup>\s*)?<a\b[^>]*\bhref="#quelle-(\d+)"[^>]*>[\s\S]*?<\/a>(?:\s*<\/sup>)?/gi;

const looksLikeUrl = (text: string): boolean =>
  /^(?:https?:\/\/|www\.)|^[\w-]+(?:\.[\w-]+)+\//i.test(text.trim());

const ENTITIES: Record<string, string> = { amp: "&", gt: ">", lt: "<", nbsp: " ", quot: '"' };
const decodeEntities = (text: string): string =>
  text.replace(/&(?:#(\d+)|([a-z]+));/gi, (match, code?: string, name?: string) =>
    code ? String.fromCodePoint(Number(code)) : (ENTITIES[name?.toLowerCase() ?? ""] ?? match),
  );

const BARE_URL = /https?:\/\/[^\s<>"]+[^\s<>".,;:)]/g;

/** Bare URLs in the text parts of html (not in tags, not inside a link) become links. */
const linkifyUrls = (html: string): string => {
  let inLink = 0;
  return html
    .split(/(<[^>]*>)/)
    .map((part) => {
      if (part.startsWith("<")) {
        if (/^<a\b/i.test(part)) inLink += 1;
        else if (/^<\/a>/i.test(part)) inLink = Math.max(0, inLink - 1);
        return part;
      }
      return inLink ? part : part.replace(BARE_URL, (url) => `<a href="${url}">${url}</a>`);
    })
    .join("");
};

/**
 * One stored Quellen entry (the inner html of a list item or paragraph) as a source with number n. The margin note
 * name is the entry text without URLs and without a trailing explanation in parentheses („taz: Titel (…). url“).
 */
const toSource = (inner: string, n: number): ArticleSource => {
  const html = prepareAffiliateLinks(linkifyUrls(inner.replace(/^\s*\[\d+\]\s*/, "").trim()));
  const href = html.match(/\bhref="([^"]+)"/)?.[1];
  const withoutUrls = inner
    .replace(ANCHOR, (_m, _a, text: string) => (looksLikeUrl(stripTags(text)) ? "" : text))
    .replace(BARE_URL, "");
  // The name is rendered as text (escaped again by Astro), so the entities of the stored html are decoded.
  const text = decodeEntities(stripTags(withoutUrls)).replace(/^\[\d+\]\s*/, "");
  const name =
    text
      .replace(/\s\([^]*$/, "")
      .replace(/[\s.,:;–-]+$/, "")
      .trim() || decodeEntities(stripTags(inner));
  return { html, n, name, sponsored: SPONSORED.test(inner), ...(href && { href }) };
};

/** The entries of one block of the stored „Quellen“ section: list items, else the block itself (a paragraph). */
const sourceEntries = (html: string): string[] => {
  const items = [...html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => m[1] ?? "");
  if (items.length) return items;
  const inner = html.replace(/^\s*<p\b[^>]*>|<\/p>\s*$/gi, "");
  return stripTags(inner) ? [inner] : [];
};

/**
 * Prepares the blocks of a post (one per top-level rich text node, images separate) for the article page:
 *  - gives every <h2> an id and collects the table of contents
 *  - lifts the stored „Quellen“ section (an h2 „Quellen“ and the blocks up to the next h2) out of the body
 *    into numbered sources, the n-th entry is footnote n
 *  - turns every footnote link (#quelle-N) into a superscript link to #qN and notes per block which sources it cites
 *  - marks word links (data-word) and collects their slugs; prepares affiliate links (SPEC F)
 */
export const processArticleBlocks = (blocks: ArticleBlock[]): ProcessedArticle => {
  const toc: TocEntry[] = [];
  const slugCounts = new Map<string, number>();
  const sources: ArticleSource[] = [];
  const parts: ArticlePart[] = [];
  const wordSlugs = new Set<string>();
  let inQuellen = false;

  const uniqueSlug = (base: string): string => {
    const key = base || "abschnitt";
    const seen = slugCounts.get(key) ?? 0;
    slugCounts.set(key, seen + 1);
    return seen === 0 ? key : `${key}-${seen + 1}`;
  };

  // Returns new strings: the blocks come from the post cache and are rendered again on every request.
  for (const block of blocks) {
    if (typeof block !== "string") {
      if (!inQuellen) parts.push({ block, notes: [] });
      continue;
    }
    let html = rewriteCmsLinks(block);

    const heading = html.match(/^\s*<h2\b([^>]*)>([\s\S]*?)<\/h2>\s*$/i);
    if (heading) {
      const [, attrs = "", inner = ""] = heading;
      const text = stripTags(inner);
      inQuellen = text.toLowerCase() === "quellen";
      if (inQuellen) continue;
      const id = attrs.match(/\bid="([^"]+)"/)?.[1] ?? uniqueSlug(slugify(text));
      toc.push({ id, text });
      if (!attrs.includes("id=")) html = `<h2${attrs} id="${id}">${inner}</h2>`;
      parts.push({ block: html, notes: [] });
      continue;
    }

    if (inQuellen) {
      for (const entry of sourceEntries(html)) sources.push(toSource(entry, sources.length + 1));
      continue;
    }

    const notes = new Set<number>();
    html = html.replace(FOOTNOTE, (_match, num: string) => {
      notes.add(Number(num));
      return `<sup><a href="#q${num}" aria-label="Quelle ${num}">${num}</a></sup>`;
    });
    html = html.replace(WORD_LINK, (match, before: string, slug: string, after: string) => {
      if (SPONSORED.test(before + after)) return match;
      wordSlugs.add(slug);
      return `<a${before} href="/wort/${slug}" data-word="${slug}"${after}>`;
    });
    parts.push({ block: prepareAffiliateLinks(html), notes: [...notes] });
  }

  const hasAffiliateLinks =
    sources.some((s) => s.sponsored) ||
    parts.some((p) => typeof p.block === "string" && SPONSORED.test(p.block));

  return { hasAffiliateLinks, parts, sources, toc, wordSlugs: [...wordSlugs] };
};
