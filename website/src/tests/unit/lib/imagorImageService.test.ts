import { describe, expect, it, vi } from "vitest";

const buildImagorPathMock = vi.fn<(src: string, options: object) => string>(
  () => "fit-in/400x200/filters:format(webp):quality(80)/encoded-url",
);
const signImagorPathMock = vi.fn(
  (path: string) => `https://assets.kasimir.dev/signed-hash/${path}`,
);

vi.mock("@utils/imagor", () => ({
  buildImagorPath: buildImagorPathMock,
  focalFilter: (x: number, y: number) => `focal(${x / 100},${y / 100})`,
  signImagorPath: signImagorPathMock,
}));

const { default: imagorImageService } = await import("../../../lib/imagorImageService");

/** The allowlist part of `image` in astro.config.mjs. */
const IMAGE_CONFIG = { domains: ["cms.berliner-schnauze.wtf"], remotePatterns: [] } as never;
/** Astro passes a logger as third argument; the service never uses it. */
const LOGGER = {} as never;

describe("imagorImageService.getURL", () => {
  it("builds and signs a path for a remote string src with width/height", () => {
    const url = imagorImageService.getURL(
      {
        format: "webp",
        height: 200,
        quality: 80,
        src: "https://cms.berliner-schnauze.wtf/foo.png",
        width: 400,
      },
      IMAGE_CONFIG,
      LOGGER,
    );

    expect(buildImagorPathMock).toHaveBeenCalledWith("https://cms.berliner-schnauze.wtf/foo.png", {
      format: "webp",
      height: 200,
      quality: 80,
      width: 400,
    });
    expect(signImagorPathMock).toHaveBeenCalledWith(
      "fit-in/400x200/filters:format(webp):quality(80)/encoded-url",
    );
    expect(url).toBe(
      "https://assets.kasimir.dev/signed-hash/fit-in/400x200/filters:format(webp):quality(80)/encoded-url",
    );
  });

  it("crops exactly with fit cover: around a percent position, else smart", () => {
    const base = {
      format: "webp",
      height: 293,
      src: "https://cms.berliner-schnauze.wtf/hero.png",
      width: 390,
    } as const;
    void imagorImageService.getURL(
      { ...base, fit: "cover", position: "30% 60%" },
      IMAGE_CONFIG,
      LOGGER,
    );
    expect(buildImagorPathMock).toHaveBeenLastCalledWith(
      base.src,
      expect.objectContaining({ filters: ["focal(0.3,0.6)"], mode: false }),
    );
    void imagorImageService.getURL({ ...base, fit: "cover" }, IMAGE_CONFIG, LOGGER);
    expect(buildImagorPathMock).toHaveBeenLastCalledWith(
      base.src,
      expect.objectContaining({ mode: false, smart: true }),
    );
    void imagorImageService.getURL(
      { ...base, fit: "contain", position: "30% 60%" },
      IMAGE_CONFIG,
      LOGGER,
    );
    expect(buildImagorPathMock.mock.lastCall?.[1]).not.toHaveProperty("mode");
  });

  it("throws when width is missing", () => {
    expect(() =>
      imagorImageService.getURL(
        { height: 200, src: "https://cms.berliner-schnauze.wtf/foo.png" },
        IMAGE_CONFIG,
        LOGGER,
      ),
    ).toThrow(/width and height/);
  });

  it("throws when height is missing", () => {
    expect(() =>
      imagorImageService.getURL(
        { src: "https://cms.berliner-schnauze.wtf/foo.png", width: 400 },
        IMAGE_CONFIG,
        LOGGER,
      ),
    ).toThrow(/width and height/);
  });

  it("returns the original asset URL for local (ESM-imported) src", () => {
    buildImagorPathMock.mockClear();
    signImagorPathMock.mockClear();

    const localSrc = { src: "/local-image-abc123.png" } as never;
    const url = imagorImageService.getURL(
      { height: 100, src: localSrc, width: 100 },
      IMAGE_CONFIG,
      LOGGER,
    );

    expect(url).toBe("/local-image-abc123.png");
    expect(buildImagorPathMock).not.toHaveBeenCalled();
    expect(signImagorPathMock).not.toHaveBeenCalled();
  });

  it("skips the fallback format at 1x density (reserved for img tag), includes other formats and densities", async () => {
    const srcSet = await imagorImageService.getSrcSet!(
      {
        densities: [1, 2],
        format: "avif",
        formats: ["avif", "webp"],
        height: 66,
        src: "https://cms.berliner-schnauze.wtf/foo.png",
        width: 48,
      },
      IMAGE_CONFIG,
      LOGGER,
    );

    expect(srcSet).toHaveLength(3);
    expect(
      srcSet.map(
        (entry: {
          descriptor?: string;
          transform: { format?: string; width?: number; height?: number };
        }) => ({
          descriptor: entry.descriptor,
          format: entry.transform.format,
          height: entry.transform.height,
          width: entry.transform.width,
        }),
      ),
    ).toEqual([
      { descriptor: "1x", format: "avif", height: 66, width: 48 },
      { descriptor: "2x", format: "avif", height: 132, width: 96 },
      { descriptor: "2x", format: "webp", height: 132, width: 96 },
    ]);
  });
});

describe("imagorImageService allowlist", () => {
  it("does not sign a host outside image.domains: original url, no srcset", async () => {
    signImagorPathMock.mockClear();
    const src = "https://evil.example/x.png";
    expect(imagorImageService.getURL({ height: 10, src, width: 10 }, IMAGE_CONFIG, LOGGER)).toBe(
      src,
    );
    expect(
      await imagorImageService.getSrcSet!(
        { densities: [1, 2], height: 10, src, width: 10 },
        IMAGE_CONFIG,
        LOGGER,
      ),
    ).toEqual([]);
    expect(signImagorPathMock).not.toHaveBeenCalled();
  });

  it("does not sign a lookalike of an allowed host", () => {
    const src = "https://cms.berliner-schnauze.wtf.evil.example/x.png";
    expect(imagorImageService.getURL({ height: 10, src, width: 10 }, IMAGE_CONFIG, LOGGER)).toBe(
      src,
    );
  });
});

describe("imagorImageService transform-shape hooks", () => {
  it("delegates validateOptions and HTML attributes to Astro's baseService, but overrides srcset generation for Imagor", async () => {
    const { baseService } = await import("astro/assets");

    expect(imagorImageService.validateOptions).toBe(baseService.validateOptions);
    expect(imagorImageService.getSrcSet).not.toBe(baseService.getSrcSet);
    expect(imagorImageService.getHTMLAttributes).toBe(baseService.getHTMLAttributes);
  });
});
