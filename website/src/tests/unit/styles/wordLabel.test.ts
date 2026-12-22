// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");

describe("v18 label class", () => {
  it("is c-word-label", () => {
    const scss = read("src/styles/components/_word-label.scss");
    expect(scss).toContain('mx.component("word-label")');
  });
});

describe("v18 minimum text size", () => {
  // SPEC §4.2/§22: no text under 13px; --font-size-sm is 12.8px and --font-size-xs 12px.
  const files = [
    "wissen",
    "zahlen",
    "footer-callout",
    "analyse",
    "rows",
    "fehler",
    "links",
    "mobile-bar",
    "netz",
    "beispiele",
    "word-label",
  ].map((n) => (n.startsWith("footer") || n === "word-label" ? n : `word-${n}`));
  it.each(files)("%s uses no font-size-sm or font-size-xs", (name) => {
    expect(read(`src/styles/components/_${name}.scss`)).not.toMatch(/font-size-(sm|xs)\b/);
  });
});
