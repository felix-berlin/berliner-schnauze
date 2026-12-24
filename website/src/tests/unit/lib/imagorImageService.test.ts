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
describe("imagorImageService.getURL", () => {
  it("builds and signs a path for a remote string src with width/height", () => {
    const url = service.getURL(
      { format: "webp", height: 200, quality: 80, src, width: 400 },
      IMAGE_CONFIG,
    );
    expect(url).toMatch(
      /^https:\/\/img\.example\/[\w-]{40}\/fit-in\/400x200\/filters:format\(webp\):quality\(80\)\//,
    );
    expect(url.endsWith(`/${encodeURIComponent(src)}`)).toBe(true);
  });

  it.each([{ height: 200 }, { width: 400 }])("throws when only %j is given", (size) => {
    expect(() => service.getURL({ ...size, src }, IMAGE_CONFIG)).toThrow(/width and height/);
  });

  it("returns the original asset URL for local (ESM-imported) src", () => {
    const localSrc = { src: "/local-image-abc123.png" } as never;
    expect(service.getURL({ height: 100, src: localSrc, width: 100 }, IMAGE_CONFIG)).toBe(
      "/local-image-abc123.png",
    );
  });
});

describe("imagorImageService srcset and crops", () => {
  it("skips the fallback format at 1x density (reserved for img tag), includes other formats and densities", () => {
    const srcSet = service.getSrcSet(
      { densities: [1, 2], format: "avif", formats: ["avif", "webp"], height: 66, src, width: 48 },
      IMAGE_CONFIG,
    );

    expect(
      srcSet.map(({ descriptor, transform }) => ({
        descriptor,
        format: transform.format,
        height: transform.height,
        width: transform.width,
      })),
    ).toEqual([
      { descriptor: "1x", format: "avif", height: 66, width: 48 },
      { descriptor: "2x", format: "avif", height: 132, width: 96 },
      { descriptor: "2x", format: "webp", height: 132, width: 96 },
    ]);
  });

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
    const contain = service.getURL(
      { fit: "contain", height: 115, position: "30% 60%", src, width: 220 },
      IMAGE_CONFIG,
    );
    expect(contain).toContain("/fit-in/220x115/");
    expect(contain).not.toContain("focal");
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

describe("imagorImageService allowlist", () => {
  it("does not sign a host outside image.domains: original url, no srcset", () => {
    const foreign = "https://evil.example/x.png";
    expect(service.getURL({ height: 10, src: foreign, width: 10 }, IMAGE_CONFIG)).toBe(foreign);
    expect(
      service.getSrcSet({ densities: [1, 2], height: 10, src: foreign, width: 10 }, IMAGE_CONFIG),
    ).toEqual([]);
  });

  it("does not sign a lookalike of an allowed host", () => {
    const lookalike = "https://cms.berliner-schnauze.wtf.evil.example/x.png";
    expect(service.getURL({ height: 10, src: lookalike, width: 10 }, IMAGE_CONFIG)).toBe(lookalike);
  });
});

describe("imagorImageService transform-shape hooks", () => {
  it("delegates validateOptions and HTML attributes to Astro's baseService, but overrides srcset generation for Imagor", async () => {
    const { baseService } = await import("astro/assets");

    expect(service.validateOptions).toBe(baseService.validateOptions);
    expect(service.getSrcSet).not.toBe(baseService.getSrcSet);
    expect(service.getHTMLAttributes).toBe(baseService.getHTMLAttributes);
  });
});
