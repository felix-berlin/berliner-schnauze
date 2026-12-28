import type { APIRoute } from "astro";

import { pngResponse, renderWordCard } from "@services/ogImage.ts";
import { fetchWordBySlug, translationTexts } from "@services/payload/words.ts";

/** `/og/<slug>.png`: the share card of a word. Rendered per request (~10 ms), cheaper than ~250 KB per word on disk. */
export const GET: APIRoute = async ({ params }) => {
  const slug = params.wordSlug?.endsWith(".png") ? params.wordSlug.slice(0, -4) : undefined;
  const word = slug ? await fetchWordBySlug(slug) : undefined;
  if (!word) return new Response(null, { status: 404 });

  return pngResponse(
    await renderWordCard({
      article: word.article,
      example: word.examples[0]?.example ?? undefined,
      meanings: translationTexts(word),
      word: word.berlinerisch,
    }),
  );
};
