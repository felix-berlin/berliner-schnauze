import { setMatomoSearch } from "@utils/analytics";
import { createSearchTracker, SEARCH_IDLE, SEARCH_SEEN } from "@utils/searchTracker.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@utils/analytics", () => ({ setMatomoSearch: vi.fn() }));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

const counted = () => vi.mocked(setMatomoSearch).mock.calls.map(([q]) => q);

/** Shows an answer for every query, `pause` ms apart. */
const typing = (queries: string[], pause = 300) => {
  const tracker = createSearchTracker("Word Search");
  for (const q of queries) {
    tracker.track(q, 1);
    vi.advanceTimersByTime(pause);
  }
  return tracker;
};

describe("createSearchTracker", () => {
  it("counts a slowly typed sentence once, as it stood in the end", () => {
    typing(["ich", "ich habe gar ni", "ich habe gar nichts", "ich habe gar nichts mehr"], 3000);
    expect(counted()).toEqual([]);
    vi.advanceTimersByTime(SEARCH_IDLE);
    expect(counted()).toEqual(["ich habe gar nichts mehr"]);
  });

  it("counts a corrected typo as one search", () => {
    typing(["Quakr", "qua", "quark"]).flush();
    expect(counted()).toEqual(["quark"]);
  });

  it("counts the longer query when it was extended after a pause and then cleared", () => {
    typing(["kiez", "kiezkneipe", ""], SEARCH_SEEN).flush();
    expect(counted()).toEqual(["kiezkneipe"]);
  });

  it("counts another case as the same search", () => {
    typing(["Quark", "quark"], SEARCH_SEEN).flush();
    expect(counted()).toHaveLength(1);
  });

  it("counts the full query when it is deleted letter by letter, not its rest", () => {
    const tracker = createSearchTracker("Word Search");
    tracker.track("quark", 2);
    vi.advanceTimersByTime(SEARCH_SEEN);
    for (const q of ["quar", "qua", "qu", "q", ""]) tracker.track(q, 9);
    vi.advanceTimersByTime(SEARCH_IDLE);
    expect(vi.mocked(setMatomoSearch).mock.calls).toEqual([["quark", "Word Search", 2]]);
  });

  it("counts a query again after clearing the field, but not while it is deleted", () => {
    const tracker = typing(["quark"], SEARCH_IDLE);
    for (const q of ["quar", "qu", ""]) tracker.track(q, 1);
    vi.advanceTimersByTime(SEARCH_IDLE);
    expect(counted()).toEqual(["quark"]);
    tracker.track("quark", 1);
    tracker.flush();
    expect(counted()).toEqual(["quark", "quark"]);
  });

  it("counts both searches when a new one replaces the old", () => {
    typing(["stulle", "kiez"], SEARCH_SEEN).flush();
    expect(counted()).toEqual(["stulle", "kiez"]);
  });

  it("tells another search with the same beginning from a longer correction", () => {
    typing(["schnabbel", "schrippe"], SEARCH_SEEN).flush();
    expect(counted()).toEqual(["schnabbel", "schrippe"]);
    vi.clearAllMocks();
    typing(["schnabel", "schnabbeln"], SEARCH_SEEN).flush();
    expect(counted()).toEqual(["schnabbeln"]);
  });

  it("counts a shortened query that the visitor stays on", () => {
    typing(["stulle mit", "stulle"], 500);
    vi.advanceTimersByTime(SEARCH_IDLE);
    expect(counted()).toEqual(["stulle"]);
  });

  it("ignores single letters, queries nobody could read, and filter changes on the same query", () => {
    typing(["b"], SEARCH_IDLE);
    typing(["kiez", ""], SEARCH_SEEN - 1);
    expect(counted()).toEqual([]);
    const tracker = typing(["quark"], SEARCH_IDLE);
    tracker.track("quark", 0);
    tracker.flush();
    expect(counted()).toEqual(["quark"]);
  });
});
