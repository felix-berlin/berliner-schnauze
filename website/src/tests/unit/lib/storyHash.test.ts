// @vitest-environment jsdom
import { resolveStoryHash, revealLinkedStories } from "@lib/storyHash.ts";
import { describe, expect, it, vi } from "vitest";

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

describe("revealLinkedStories", () => {
  const withSection = () => {
    document.body.innerHTML = '<div id="jeschichten"></div>';
    const section = document.getElementById("jeschichten")!;
    section.scrollIntoView = vi.fn();
    return section;
  };

  it("scrolls the Jeschichten section into view for a story hash, old and new", () => {
    const section = withSection();
    expect(revealLinkedStories("#story-3")).toBe(true);
    expect(revealLinkedStories("#kommentar-3")).toBe(true);
    expect(section.scrollIntoView).toHaveBeenCalledTimes(2);
  });

  it("does nothing for another hash", () => {
    const section = withSection();
    expect(revealLinkedStories("#sagste")).toBe(false);
    expect(revealLinkedStories("")).toBe(false);
    expect(section.scrollIntoView).not.toHaveBeenCalled();
  });
});
