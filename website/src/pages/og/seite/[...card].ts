import type { APIRoute } from "astro";

import { pngResponse, renderTitleCard } from "@services/ogImage.ts";
import { fetchAllThemen } from "@services/payload/themen.ts";
import { PAGE_CARDS } from "@utils/defaultOgImage.ts";

const titleOf = async (card: string): Promise<string | undefined> => {
  if (Object.hasOwn(PAGE_CARDS, card)) return PAGE_CARDS[card as keyof typeof PAGE_CARDS];
  const slug = card.startsWith("themen/") ? card.slice("themen/".length) : undefined;
  return slug ? (await fetchAllThemen()).find((t) => t.slug === slug)?.name : undefined;
};

/** `/og/seite/<card>.png`: the standard card. Titles come from the site only, never from the url. */
export const GET: APIRoute = async ({ params }) => {
  const card = params.card?.endsWith(".png") ? params.card.slice(0, -4) : undefined;
  const title = card ? await titleOf(card) : undefined;
  if (!title) return new Response(null, { status: 404 });

  return pngResponse(
    await renderTitleCard(
      title,
      card === "standard" ? "Wörterbuch für Berlinerisch" : "Berliner Schnauze",
    ),
  );
};
