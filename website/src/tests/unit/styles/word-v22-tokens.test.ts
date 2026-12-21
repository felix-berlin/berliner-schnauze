// @vitest-environment node
import { readFileSync } from "node:fs";

// Word page v22 SPEC §3.2 (middle dot), §3.3 (tokens) and §18 (contrast).
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const tokens = (theme: "light" | "dark") =>
  JSON.parse(read(`../../../../tokens/semantic.${theme}.tokens.json`));
const light = tokens("light");
const dark = tokens("dark");

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
const linear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};
const contrast = (a: string, b: string) => {
  const [la, lb] = [luminance(a), luminance(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};
// color-mix(in srgb, fg p, bg), rounded to bytes like the token JSON
const mix = (fg: string, bg: string, p: number) =>
  `#${rgb(fg)
    .map((v, i) => Math.round(v * p + rgb(bg)[i]! * (1 - p)))
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;

const palette = (t: typeof light, dBl: string) => ({
  dBl,
  dBlText: (t["d-bl-text"].$value.hex ?? dBl) as string,
  page: t.color.warm.ground.$value.hex as string,
  surface: t.color.warm.community.$value.hex as string,
  t3: t.color.warm.muted.$value.hex as string,
});
const themes = {
  dark: palette(dark, dark["d-bl"].$value.hex),
  light: palette(light, light["d-bl"].$value.hex),
};

describe("word page v22 tokens", () => {
  it("sets --t3 (color.warm.muted) and --d-bl-text to the SPEC values", () => {
    expect(themes.light.t3).toBe("#4a545e");
    expect(themes.dark.t3).toBe("#a8b2bc");
    expect(themes.light.dBlText).toBe("#2f5a80");
    expect(dark["d-bl-text"].$value).toBe("{d-bl}");
  });

  it.each(Object.entries(themes))("community surface is d-bl 12%% into the page (%s)", (_, t) => {
    expect(t.surface).toBe(mix(t.dBl, t.page, 0.12));
  });

  it.each(Object.entries(themes))(
    "text on the page and the community surface passes AA (%s)",
    (_, t) => {
      for (const bg of [t.page, t.surface]) {
        expect(contrast(t.t3, bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(t.dBlText, bg)).toBeGreaterThanOrEqual(4.5);
      }
    },
  );

  it("the Punkt face (U+00B7 only) sits before Berlin in the body font", () => {
    const css = read("../../../styles/tokens/_tokens.generated.scss");
    expect(css).toMatch(/^\s*--font-family-body: var\(--font-punkt\), var\(--font-berlin\);/m);
    const config = read("../../../../astro.config.mjs");
    expect(config).toMatch(
      /name: "Punkt",[\s\S]*?display: "fallback",[\s\S]*?unicodeRange: \["U\+00B7"\]/,
    );
    expect(read("../../../components/BaseHead.astro")).toContain(
      '<Font cssVariable="--font-punkt" />',
    );
  });
});
