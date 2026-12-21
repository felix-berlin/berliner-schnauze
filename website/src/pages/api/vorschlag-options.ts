import type { APIRoute } from "astro";

import { fetchAllThemen } from "@services/payload/themen.ts";
import { logRouteError } from "@utils/logError.ts";

/** The topics the suggestion form offers as pills: only those that hold words (SPEC D2). */
export const GET: APIRoute = async () => {
  try {
    const themen = (await fetchAllThemen())
      .filter((t) => t.count > 0)
      .map(({ name, slug }) => ({ name, slug }));
    return Response.json({ themen }, { headers: { "Cache-Control": "public, max-age=300" } });
  } catch (error) {
    logRouteError("vorschlag-options", error);
    // Not cached: the form asks again the next time "Mehr zum Wort" opens.
    return Response.json({ error: "Themen konnten nicht geladen werden." }, { status: 502 });
  }
};
