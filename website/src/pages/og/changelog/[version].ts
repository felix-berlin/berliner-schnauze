import type { APIRoute } from "astro";

import { cleanTitle } from "@lib/changelog.ts";
import { pngResponse, renderTitleCard } from "@services/ogImage.ts";
import { fetchAllChangelogs } from "@services/payload/changelogs.ts";

/** `/og/changelog/<version>.png`: the share card of a version without a title image. */
export const GET: APIRoute = async ({ params }) => {
  const version = params.version?.endsWith(".png") ? params.version.slice(0, -4) : undefined;
  const entry = version
    ? (await fetchAllChangelogs()).find((e) => e.version === version)
    : undefined;
  if (!entry) return new Response(null, { status: 404 });

  const title = cleanTitle(entry.title).replace(/"([^"]*)"/g, "„$1“");
  return pngResponse(await renderTitleCard(title, `Version ${entry.version}`));
};
