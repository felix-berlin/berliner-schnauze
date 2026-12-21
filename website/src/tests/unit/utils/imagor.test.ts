import { describe, expect, it, vi } from "vitest";

vi.mock("astro:env/server", () => ({
  IMAGOR_HOST: "https://assets.kasimir.dev",
  IMAGOR_SECRET: "1234",
}));

const { buildImagorPath, signImagorPath } = await import("@utils/imagor");

describe("focalFilter", () => {
  it("turns percent into Imagor's 0..1 floats and keeps 100% below 1", async () => {
    const { focalFilter } = await import("@utils/imagor");
    expect(focalFilter(50, 25)).toBe("focal(0.5,0.25)");
    expect(focalFilter(100, 0)).toBe("focal(0.999,0)");
  });
});

describe("buildImagorPath", () => {
  it("defaults to fit-in and leaves the mode out with mode false (exact crop)", () => {
    const url = "https://x.test/a.png";
    expect(buildImagorPath(url, { height: 1, width: 2 })).toMatch(/^fit-in\/2x1\//);
    expect(buildImagorPath(url, { height: 1, mode: false, width: 2 })).toMatch(/^2x1\//);
  });

  it("builds a fit-in path with format, quality, and an encoded upstream URL", () => {
    const path = buildImagorPath("https://cms.berliner-schnauze.wtf/wp-content/uploads/foo.png", {
      format: "webp",
      height: 200,
      quality: 80,
      width: 400,
    });

    expect(path).toBe(
      "fit-in/400x200/filters:format(webp):quality(80)/https%3A%2F%2Fcms.berliner-schnauze.wtf%2Fwp-content%2Fuploads%2Ffoo.png",
    );
  });

  it("defaults quality to 80 and format to webp when omitted", () => {
    const path = buildImagorPath("https://upload.wikimedia.org/x.jpg", {
      height: 50,
      width: 100,
    });

    expect(path).toBe(
      "fit-in/100x50/filters:format(webp):quality(80)/https%3A%2F%2Fupload.wikimedia.org%2Fx.jpg",
    );
  });

  it("appends custom Imagor filters when provided", () => {
    const path = buildImagorPath("https://cms.berliner-schnauze.wtf/wp-content/uploads/foo.png", {
      filters: ["sharpen(2)", "contrast(1.2)"],
      format: "avif",
      height: 200,
      quality: 70,
      width: 400,
    });

    expect(path).toBe(
      "fit-in/400x200/filters:format(avif):quality(70):sharpen(2):contrast(1.2)/https%3A%2F%2Fcms.berliner-schnauze.wtf%2Fwp-content%2Fuploads%2Ffoo.png",
    );
  });

  it("omits an all-zero padding", () => {
    const path = buildImagorPath("https://cms.berliner-schnauze.wtf/wp-content/uploads/foo.png", {
      height: 1,
      padding: { left: 0, top: 0 },
      width: 2,
    });
    expect(path).not.toContain("0x0:0x0");
  });

  it("supports alternate endpoint modes and layout metadata when configured", () => {
    const path = buildImagorPath("https://cms.berliner-schnauze.wtf/wp-content/uploads/foo.png", {
      align: { horizontal: "left", vertical: "top" },
      filters: ["grayscale()"],
      height: 200,
      mode: "stretch",
      padding: { bottom: 40, left: 10, right: 30, top: 20 },
      smart: true,
      width: 400,
    });

    expect(path).toBe(
      "stretch/400x200/10x20:30x40/left/top/smart/filters:format(webp):quality(80):grayscale()/https%3A%2F%2Fcms.berliner-schnauze.wtf%2Fwp-content%2Fuploads%2Ffoo.png",
    );
  });
});

describe("signImagorPath", () => {
  it("matches Imagor's own reference test vector (cshum/imagor imagorpath/params_test.go, SHA256 signer)", () => {
    // Reference vector: secret "1234", HMAC-SHA256, base64url, truncated to 40 chars.
    const path = "meta/10x11:12x13/fit-in/-300x-200/5x6/left/top/smart/filters:some_filter()/img";

    const signed = signImagorPath(path);

    expect(signed).toBe(
      "https://assets.kasimir.dev/XBCO7esuLsNQuSF2v9ie36pESRGx2rzLjhUxXWnV/meta/10x11:12x13/fit-in/-300x-200/5x6/left/top/smart/filters:some_filter()/img",
    );
  });

  it("is deterministic for the same input", () => {
    expect(signImagorPath("fit-in/1x1/x")).toBe(signImagorPath("fit-in/1x1/x"));
  });

  it("produces a different hash when the path changes", () => {
    expect(signImagorPath("fit-in/1x1/a")).not.toBe(signImagorPath("fit-in/1x1/b"));
  });
});
