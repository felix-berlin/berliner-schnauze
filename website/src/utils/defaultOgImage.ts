import { SITE_URL } from "astro:env/client";

import type { Seo } from "@/types/seo.ts";

/** Titles of the standard share cards (`/og/seite/<key>.png`); `standard` serves every page without its own. */
export const PAGE_CARDS = {
  spiel: "Berliner oder nich?",
  standard: "Berliner Schnauze",
  suche: "Wörter suchen",
  themen: "Berlinerisch nach Themen",
} as const;

/** og:image of a page without its own picture. */
export const defaultOgImage = (
  alt: string,
  card: keyof typeof PAGE_CARDS | `themen/${string}` = "standard",
): NonNullable<Seo["opengraphImage"]> => ({
  alt,
  height: "630",
  sourceUrl: new URL(`/og/seite/${card}.png`, SITE_URL).href,
  type: "image/png",
  width: "1200",
});
