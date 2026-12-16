import type { APIRoute } from "astro";

import { ttlBy } from "@services/cache.ts";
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

  // TODO(changelog): SPEC F2 wants the title image of the matching major version small on the right; astro-og-canvas
  // only draws a local file as logo, so it needs a download of the Imagor crop first.
  const image = await card(entry.version);
  return new Response(image, {
    headers: { "Cache-Control": "public, max-age=86400", "Content-Type": "image/png" },
  });
};

// One render per version and day in memory (~90 small PNGs); a CMS edit empties it through the cache stamp.
// shortcut: lost on restart, unlike the disk cache of /og/<word>.png; add one if cold renders show up in the load.
const card = ttlBy(86_400_000, 200, async (version: string) => {
  const title = (await fetchAllChangelogs()).find((e) => e.version === version)?.title ?? "";
  return renderOgImage({
    bgGradient: [[252, 247, 239]], // the Magazin plate cream (--color-plate-surface)
    border: { color: [207, 87, 54], side: "inline-start", width: 16 },
    cacheDir: false,
    description: title,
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
    title: `Version ${version}`,
  });
});
