import { resolveStoryHash } from "@lib/storyHash.ts";
import { describe, expect, it } from "vitest";

describe("resolveStoryHash", () => {
  it("reads #story-<id> and the old #kommentar-<id>", () => {
    expect(resolveStoryHash("#story-12")).toBe("12");
    expect(resolveStoryHash("#kommentar-12")).toBe("12");
  });

  it("ignores anything else", () => {
    for (const hash of ["", "#", "#foo", "#story-", "#story-abc", "#story-12x", "#story--1"])
      expect(resolveStoryHash(hash)).toBeNull();
  });
});
