import { BERLIN } from "@utils/berlinTime.ts";
import { SITE_NAME, SITE_URL } from "astro:env/client";

import type { Seo } from "@/types/seo";

/**
 * Returns the route to a word
 *
 * @param   {string}  word
 *
 * @return  {string}
 */
export const routeToWord = (word: string | null | undefined): string => {
  if (typeof word !== "string") {
    console.error(`routeToWord: "${word}" is not a string`);

    return "/wort";
  }

  return `/wort/${word}`;
};

/**
 * Returns a random element from the given array
 *
 * @param   {any[]}  elements  [elements description]
 *
 * @return  {any}              [return description]
 */
// oxlint-disable-next-line typescript/no-explicit-any
export const randomElement = (elements: any[]): any => {
  return elements[Math.floor(Math.random() * elements.length)];
};

/** Returns a shuffled copy of `arr` (Fisher–Yates); `random` is injectable for tests. */
export function shuffle<T>(arr: readonly T[], random: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    // Both indices are within the copied array for random() in [0, 1).
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** `k` random items of `arr`, as `shuffle(arr).slice(0, k)` but without copying the whole array (a partial Fisher–Yates). */
export function sample<T>(arr: readonly T[], k: number, random: () => number = Math.random): T[] {
  const moved = new Map<number, number>(); // index -> index of the item now there
  const picked: T[] = [];
  for (let i = 0; i < Math.min(k, arr.length); i++) {
    const j = i + Math.floor(random() * (arr.length - i));
    // The map tracks only indices within arr.
    picked.push(arr[moved.get(j) ?? j]!);
    moved.set(j, moved.get(i) ?? i);
  }
  return picked;
}

export const seoData = (
  data: { seo?: Seo; title: string },
  baseUrl: string = SITE_URL,
): { seo: Seo; title: string } => {
  return {
    seo: {
      ...data.seo,
      opengraphSiteName: SITE_NAME,
      opengraphUrl: baseUrl,
    },
    title: data.title,
  };
};

/**
 * Formats a date to a human readable string
 */
export const formattedDate = (date?: string, locale = "de-DE") => {
  if (!date) return;
  const dateToFormat = new Date(date);

  return dateToFormat.toLocaleString(locale, {
    day: "numeric",
    month: "long",
    // Payload dates are UTC; show the day it was in Berlin, whatever zone the server runs in.
    timeZone: BERLIN,
    year: "numeric",
  });
};

/** A noindex page without its own canonical gets none: pointing it at an indexable URL sends mixed signals. */
export const hasCanonicalLink = (seo?: { canonical?: string; robots?: string }): boolean =>
  !!seo?.canonical || !seo?.robots?.includes("noindex");

export const canonicalUrl = (pathname: string, site: URL | undefined): string =>
  new URL(pathname.replace(/\.html$/, ""), site).toString().replace(/\/$/, "");

/** JSON for a `<script type="application/ld+json">` via set:html: `<` escaped so a field can't close the tag. */
export const jsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, "\\u003c");

/** BreadcrumbList JSON-LD of a trail. */
export const breadcrumbJsonLd = (
  crumbs: { href: string; text: string }[],
  site: URL | undefined,
): string =>
  jsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(({ href, text }, i) => ({
      "@type": "ListItem",
      item: { "@id": canonicalUrl(href, site), name: text },
      position: i + 1,
    })),
  });

/** True when a key event lands in a text field, select or contenteditable: global shortcuts must leave it alone. */
export const isEditableTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.matches("input:not([type=radio], [type=checkbox]), textarea, select"));
