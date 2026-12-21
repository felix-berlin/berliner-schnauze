import { describe, expect, it, vi } from "vitest";

vi.mock("astro:env/server", () => ({
  IMAGOR_HOST: "https://img.example",
  IMAGOR_SECRET: "geheim",
}));

const { default: service } = await import("@/lib/imagorImageService");

/** The allowlist part of `image` in astro.config.mjs. */
const IMAGE_CONFIG = { domains: ["cms.berliner-schnauze.wtf"], remotePatterns: [] } as never;
const src = "https://cms.berliner-schnauze.wtf/api/media/file/hero.png";

// Unmocked: the real service with the real Imagor path builder and signing.
describe("imagorImageService with the real Imagor paths", () => {
  it("turns widths into w-descriptors at the same aspect ratio (magazin plates)", () => {
    const set = service.getSrcSet!(
      { formats: ["avif", "webp"], height: 115, src, width: 220, widths: [110, 220, 440] },
      IMAGE_CONFIG,
    );
    const avif = set.filter((s) => s.transform.format === "avif");
    expect(avif.map((s) => s.descriptor)).toEqual(["110w", "220w", "440w"]);
    expect(avif.map((s) => [s.transform.width, s.transform.height])).toEqual([
      [110, 58],
      [220, 115],
      [440, 230],
    ]);
    // w-descriptors ignore the <img> src, so the fallback keeps its base width too
    expect(set.filter((s) => s.transform.format === "webp").map((s) => s.descriptor)).toEqual([
      "110w",
      "220w",
      "440w",
    ]);
  });

  it("crops exactly around the focal point with fit cover, fit-in otherwise", () => {
    const cover = service.getURL(
      { fit: "cover", format: "avif", height: 293, position: "25% 60%", src, width: 390 },
      IMAGE_CONFIG,
    );
    expect(cover).toMatch(
      /^https:\/\/img\.example\/[\w-]{40}\/390x293\/filters:format\(avif\):quality\(80\):focal\(0\.25,0\.6\)\//,
    );
    const smart = service.getURL(
      { fit: "cover", format: "avif", height: 293, src, width: 390 },
      IMAGE_CONFIG,
    );
    expect(smart).toContain("/390x293/smart/filters:");
    const plain = service.getURL({ format: "webp", height: 115, src, width: 220 }, IMAGE_CONFIG);
    expect(plain).toContain("/fit-in/220x115/");
  });

  it("keeps the focal crop in every srcset width (changelog hero)", () => {
    const options: Parameters<typeof service.getSrcSet>[0] = {
      fit: "cover",
      format: "avif",
      height: 878,
      position: "50% 40%",
      src,
      width: 1170,
      widths: [390, 1170],
    };
    const [small] = service.getSrcSet(options, IMAGE_CONFIG);
    const url = service.getURL(small!.transform, IMAGE_CONFIG);
    expect(url).toMatch(/\/390x293\/filters:format\(avif\):quality\(80\):focal\(0\.5,0\.4\)\//);
    expect(url).not.toContain("fit-in");
  });
});
