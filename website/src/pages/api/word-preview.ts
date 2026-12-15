import type { APIRoute } from "astro";

import { fetchWordBySlug, translationTexts } from "@services/payload/words.ts";
import { setPageCache } from "@utils/cacheHeaders.ts";

/** The short info of the magazin word preview (SPEC F „Wortvorschau“), loaded when the preview opens. */
export type WordPreview = { audio?: string; translation?: string; type?: string; word: string };

export const GET: APIRoute = async ({ url }) => {
  const word = await fetchWordBySlug(url.searchParams.get("slug") ?? "");
  if (!word) return Response.json({ error: "not found" }, { status: 404 });

  const audio = word.berlinerischAudio.find((row) => row.audio.url)?.audio.url;
  const body: WordPreview = {
    word: word.berlinerisch,
    ...(word.wordTypes[0]?.name && { type: word.wordTypes[0].name }),
    ...(translationTexts(word)[0] && { translation: translationTexts(word)[0] }),
    ...(audio && { audio }),
  };
  return setPageCache(Response.json(body));
};
