import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("HTML page Cache-Control", () => {
  it("is what the page sends, with no other Cache-Control literal beside it", () => {
    const page = readFileSync(
      new URL("../../../pages/wort/[...wordSlug].astro", import.meta.url),
      "utf8",
    );
    expect(page).toContain("headers.set('Cache-Control', PAGE_CACHE_CONTROL)");
    expect(page).not.toMatch(/stale-while-revalidate|s-maxage/);
  });
});
