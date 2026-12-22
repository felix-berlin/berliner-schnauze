import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// `r` carries the player's name (share link); it must never reach Matomo.
describe("Matomo config", () => {
  it("drops the share parameter from tracked URLs", () => {
    expect(readFileSync("astro.config.mjs", "utf8")).toContain('["setExcludedQueryParams", ["r"]]');
  });
});
