import type { APIRoute } from "astro";

import { toPostWord } from "@lib/magazin.ts";
import { fetchWordBySlug } from "@services/payload/words.ts";
import { setPageCache } from "@utils/cacheHeaders.ts";

/** The short info of the magazin word preview (SPEC F „Wortvorschau“), loaded when the preview opens. */
export type WordPreview = { audio?: string; translation?: string; type?: string; word: string };

export const GET: APIRoute = async ({ url }) => {
  const word = await fetchWordBySlug(url.searchParams.get("slug") ?? "");
  if (!word) return Response.json({ error: "not found" }, { status: 404 });

  const { slug: _slug, ...base } = toPostWord(word);
  const audio = word.berlinerischAudio.find((row) => row.audio.url)?.audio.url;
  const body: WordPreview = {
    ...base,
    ...(word.wordTypes[0]?.name && { type: word.wordTypes[0].name }),
    ...(audio && { audio }),
  };
  return setPageCache(Response.json(body));
};
