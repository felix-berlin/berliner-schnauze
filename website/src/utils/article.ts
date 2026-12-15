import type { ArticleBlock } from "@services/payload/posts.ts";

import { PAYLOAD_SERVER_URL } from "astro:env/server";
import { decodeEntities, htmlToText } from "payload-app/html-text";
// `?raw` yields the SVG string; the unplugin-icons astro types declare every ~icons import a component.
import externalLinkSvg from "~icons/lucide/external-link?raw";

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
  /** The source name for the margin note, see toSource. */
  name: string;
  sponsored: boolean;
}

/** A body block and the footnote numbers it cites, in order: the margin note of that block (from 808px). */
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

// An affiliate link as decorateLink leaves it (rel="sponsored nofollow").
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

// SPEC F: the „extern“ symbol after an affiliate link (sized in _magazin.scss)
const EXTERNAL_ICON = (externalLinkSvg as unknown as string).replace(
  "<svg",
  '<svg class="external" aria-hidden="true"',
);
export const AD_TAG = '<span class="ad-tag">Anzeige</span>';

// A word page link: root-relative (Payload internal link, docPath) or absolute against the site.
const WORD_HREF =
  /^<a\b([^>]*?)\shref="(?:https?:\/\/(?:www\.)?berliner-schnauze\.wtf)?\/wort\/([^"/?#]+)\/?"/i;

// Percent-encoded or capitalised slugs from WordPress links. Only letters, digits and hyphens survive decoding
// (it lands in attributes: %22 must not become a quote); anything else is null and the link stays untouched.
const decodeSlug = (slug: string): string | null => {
  let decoded: string;
  try {
    decoded = decodeURIComponent(slug).toLowerCase();
  } catch {
    return null;
  }
  return /^[\p{L}\p{N}-]+$/u.test(decoded) ? decoded : null;
};

/**
 * One rendered link node of a post (the Lexical link converter, see services/payload/posts.ts): CMS links become
 * root-relative, an affiliate link (the „Werbelink“ checkbox) opens in a new tab with rel="sponsored nofollow",
 * the symbol and the „Anzeige“ label (SPEC F), a word page link gets data-word for the preview and the word list.
 */
export const decorateLink = (html: string, sponsored: boolean): string => {
  const link = rewriteCmsLinks(html);
  if (sponsored) {
    return link.replace(/^<a\b([^>]*)>([\s\S]*)<\/a>$/, (_match, attrs: string, inner: string) => {
      const rest = attrs.replace(/\s(?:rel|target|aria-describedby)="[^"]*"/gi, "");
      return `<a${rest} rel="sponsored nofollow" target="_blank" aria-describedby="anzeige">${inner}${EXTERNAL_ICON}</a>${AD_TAG}`;
    });
  }
  return link.replace(WORD_HREF, (match, before: string, rawSlug: string) => {
    const slug = decodeSlug(rawSlug);
    return slug ? `<a${before} href="/wort/${slug}" data-word="${slug}"` : match;
  });
};

// A footnote reference as stored today: a link to #quelle-N (text „[N]“), possibly already inside a <sup>.
const FOOTNOTE = /(?:<sup>\s*)?<a\b[^>]*\bhref="#quelle-(\d+)"[^>]*>[\s\S]*?<\/a>(?:\s*<\/sup>)?/gi;

const looksLikeUrl = (text: string): boolean =>
  /^(?:https?:\/\/|www\.)|^[\w-]+(?:\.[\w-]+)+\//i.test(text.trim());

// Stops at whitespace, tags and quotes (also German ones); trimUrl drops escaped quotes and trailing punctuation.
const BARE_URL = /https?:\/\/[^\s<>"“”„«»']+/g;
const trimUrl = (match: string): string => {
  const url = match.replace(/&(?:quot|#0?39|#34|gt|lt);[^]*$/, "").replace(/[.,;:]+$/, "");
  // A closing parenthesis belongs to the URL only when it opened one (Wikipedia „…_(Begriff)“).
  return url.endsWith(")") && !url.includes("(") ? url.slice(0, -1) : url;
};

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
      return inLink
        ? part
        : part.replace(BARE_URL, (match) => {
            const url = trimUrl(match);
            return `<a href="${url}">${url}</a>${match.slice(url.length)}`;
          });
    })
    .join("");
};

/**
 * One stored Quellen entry (the inner html of a list item or paragraph) as a source with number n. The margin note
 * name is the entry text without URLs and without a trailing explanation in parentheses („taz: Titel (…). url“).
 */
const toSource = (inner: string, fallback: number): ArticleSource => {
  // The stored „[N]“ is the footnote number; the position counts only for entries without one.
  const n = Number(inner.match(/^\s*\[(\d+)\]/)?.[1] ?? fallback);
  const body = inner.replace(/^\s*\[\d+\]\s*/, "").trim();
  const html = linkifyUrls(body);
  // Stored hrefs are html-escaped; Astro escapes the attribute again, so decode (keeps „&“ in query strings).
  const rawHref = html.match(/\bhref="([^"]+)"/)?.[1];
  const href = rawHref && decodeEntities(rawHref);
  const withoutUrls = body
    .replaceAll(AD_TAG, "")
    .replace(ANCHOR, (_m, _a, text: string) => (looksLikeUrl(stripTags(text)) ? "" : text))
    .replace(BARE_URL, (match) => match.slice(trimUrl(match).length));
  // The name is rendered as text (escaped again by Astro), so the entities of the stored html are decoded.
  const name =
    htmlToText(withoutUrls)
      .replace(/\s\([^]*$/, "")
      .replace(/[\s.,:;–-]+$/, "")
      .trim() || htmlToText(body).trim();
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
 *    into numbered sources (the stored „[N]“, else the position)
 *  - turns every footnote link (#quelle-N) into a superscript link to #qN and notes per block which sources it cites;
 *    a footnote without a matching source stays a plain number (logged)
 *  - collects the slugs of the word links (data-word, set by decorateLink)
 */
export const processArticleBlocks = (blocks: ArticleBlock[]): ProcessedArticle => {
  const toc: TocEntry[] = [];
  // Ids the article page sets itself: a heading „Wörter“ must not take #woerter from the words section.
  const slugCounts = new Map(
    ["anzeige", "quellen-titel", "weiterlesen", "woerter", "woerter-titel"].map((id) => [id, 1]),
  );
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

  // Never mutates `blocks`: it is the cached array, rendered again on every request.
  for (const block of blocks) {
    if (typeof block !== "string") {
      if (!inQuellen) parts.push({ block, notes: [] });
      continue;
    }
    let html = block;

    const heading = html.match(/^\s*<h2\b([^>]*)>([\s\S]*?)<\/h2>\s*$/i);
    if (heading) {
      const [, attrs = "", inner = ""] = heading;
      // Rendered as text by Astro (escaped again), so the entities of the stored html are decoded.
      const text = htmlToText(inner).trim();
      inQuellen = /^quellen\b/i.test(text);
      if (inQuellen) continue;
      // lexicalToHtml already sets an id, but not unique against the other headings and the page's own ids.
      const id = uniqueSlug(slugify(text));
      toc.push({ id, text });
      html = `<h2${attrs.replace(/\s+id="[^"]*"/, "")} id="${id}">${inner}</h2>`;
      parts.push({ block: html, notes: [] });
      continue;
    }

    if (inQuellen) {
      for (const entry of sourceEntries(html))
        sources.push(toSource(entry, (sources.at(-1)?.n ?? 0) + 1));
      continue;
    }

    const notes = new Set<number>();
    html = html.replace(FOOTNOTE, (_match, num: string) => {
      notes.add(Number(num));
      return `<sup><a href="#q${num}" aria-label="Quelle ${num}">${num}</a></sup>`;
    });
    for (const [, slug = ""] of html.matchAll(/\bdata-word="([^"]+)"/g)) wordSlugs.add(slug);
    parts.push({ block: html, notes: [...notes] });
  }

  // A footnote without a source would jump nowhere: it stays a plain number and its margin note drops.
  const known = new Set(sources.map((s) => s.n));
  const orphans = new Set(parts.flatMap((p) => p.notes.filter((n) => !known.has(n))));
  if (orphans.size) {
    console.warn(`[magazin] footnotes without a source: ${[...orphans].join(", ")}`);
    for (const part of parts) {
      if (typeof part.block !== "string" || !part.notes.some((n) => orphans.has(n))) continue;
      part.block = part.block.replace(
        /<sup><a href="#q(\d+)"[^>]*>\d+<\/a><\/sup>/g,
        (match, num: string) => (orphans.has(Number(num)) ? `<sup>${num}</sup>` : match),
      );
      part.notes = part.notes.filter((n) => known.has(n));
    }
  }

  const hasAffiliateLinks =
    sources.some((s) => s.sponsored) ||
    parts.some((p) => typeof p.block === "string" && SPONSORED.test(p.block));

  return { hasAffiliateLinks, parts, sources, toc, wordSlugs: [...wordSlugs] };
};
