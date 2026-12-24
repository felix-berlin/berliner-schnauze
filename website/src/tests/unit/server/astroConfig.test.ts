import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Static guards: these settings only show up in a browser or under load, where e2e does not look.
const config = readFileSync(new URL("../../../../astro.config.mjs", import.meta.url), "utf8");

describe("astro.config.mjs", () => {
  it("never makes the service worker answer a page load with the precached homepage", () => {
    // Omitted, @vite-pwa/astro sets it to "/" itself.
    expect(config).toMatch(/navigateFallback\s*:\s*null\b/);
  });

  it("caps request bodies: the suggest-word POST is anonymous and parsed before validation", () => {
    expect(config).toMatch(/bodySizeLimit\s*:\s*\d/);
  });

  it("runtime-caches Kalle's mood stylesheets by their hashed build name", () => {
    // They are left out of the precache, so this route is their only offline copy.
    const source = config.match(/(\/\\\/kalle-mood-[^\n]*?\$\/)\.test/)?.[1];
    expect(source).toBeDefined();
    const pattern = new RegExp(source!.slice(1, -1));
    expect(pattern.test("/_astro/kalle-mood-thumbs-up.Ab_c-1D.css")).toBe(true);
    expect(pattern.test("/_astro/kalle-mood-wave.BUjEWzv_.css.map")).toBe(false);
  });

  // `r` carries the player's name (share link); it must never reach Matomo.
  it("drops the share parameter from tracked URLs", () => {
    expect(config).toContain('["setExcludedQueryParams", ["r"]]');
  });
});
