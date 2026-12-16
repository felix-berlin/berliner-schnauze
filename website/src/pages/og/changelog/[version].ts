import type { APIRoute } from "astro";

import { cleanTitle } from "@lib/changelog.ts";
import { renderOgImage } from "@services/ogImage.ts";
import { fetchAllChangelogs } from "@services/payload/changelogs.ts";

/**
 * `/og/changelog/<version>.png`: the share card of a version without a title image (SPEC F2): cream plate,
 * „Version x.y.z“ and the title. Rendered on request: the build has no database, so it cannot render them up front.
 */
export const GET: APIRoute = async ({ params }) => {
  const version = params.version?.endsWith(".png") ? params.version.slice(0, -4) : undefined;
  const entry = version
    ? (await fetchAllChangelogs()).find((e) => e.version === version)
    : undefined;
  if (!entry) return new Response(null, { status: 404 });

  // TODO(changelog): SPEC F2 wants the title image of the matching major version small on the right; it waits for
  // the image field (SPEC G.5).
  // shortcut: no disk cache like /og/<word>.png, each request renders (~90 versions, rarely shared); add one if
  // the renders show up in the server load.
  const image = await renderOgImage({
    bgGradient: [[252, 247, 239]], // the Magazin plate cream (--color-plate-surface)
    border: { color: [207, 87, 54], side: "inline-start", width: 16 },
    cacheDir: false,
    description: cleanTitle(entry.title),
    font: {
      description: {
        color: [43, 51, 59],
        families: ["Berlin"],
        lineHeight: 1.15,
        size: 64,
        weight: "Bold",
      },
      title: { color: [196, 80, 46], families: ["Berlin"], lineHeight: 1.2, size: 40 },
    },
    fonts: ["./src/assets/fonts/Berlin-Bold.woff2"],
    padding: 72,
    title: `Version ${entry.version}`,
  });
  return new Response(image, {
    headers: { "Cache-Control": "public, max-age=86400", "Content-Type": "image/png" },
  });
};
