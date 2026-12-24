import { canonicalUrl } from "@utils/helpers";
import { describe, expect, it } from "vitest";

describe("canonicalUrl", () => {
  const site = new URL("https://berliner-schnauze.wtf");

  // Astro's static build appends .html to Astro.url.pathname.
  it.each([
    ["/wort/schnauze", "/wort/schnauze"],
    ["/", ""],
    ["/wort/", "/wort"],
    ["/wort/schnauze?q=1", "/wort/schnauze?q=1"],
    ["/wort/aasen.html", "/wort/aasen"],
    ["/wort.html", "/wort"],
    ["/index.html", "/index"],
    ["/wort/schnauze.html.backup", "/wort/schnauze.html.backup"],
  ])("maps %s to the site url plus %j", (path, expected) => {
    expect(canonicalUrl(path, site)).toBe(`https://berliner-schnauze.wtf${expected}`);
  });
});
