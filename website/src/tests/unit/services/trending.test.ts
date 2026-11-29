import { beforeEach, describe, expect, it, vi } from "vitest";

const { find, trending } = vi.hoisted(() => ({ find: vi.fn(), trending: vi.fn() }));
vi.mock("@services/payload.ts", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getPayloadClient: async () => ({ find }),
}));
vi.mock("payload-app/word-stats", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  trending,
}));

import { getTrendRanks } from "@services/payload/trending.ts";

beforeEach(() => {
  trending.mockReset();
  find.mockReset();
});

describe("getTrendRanks", () => {
  // The memo lives per module and for 5 minutes: the failing case runs first, nothing is cached yet.
  it("is empty and logs when the trend data is unavailable", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    trending.mockRejectedValue(new Error("db down"));
    expect((await getTrendRanks()).size).toBe(0);
    expect(error).toHaveBeenCalledWith("[trending] ranks unavailable:", expect.any(Error));
    error.mockRestore();
  });

  it("maps slug to rank over the 7-day views and warns about words that are no longer visible", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    trending.mockResolvedValue([
      { value: 1, views: 9, word: 7 },
      { value: 1, views: 5, word: 99 },
      { value: 1, views: 4, word: 8 },
    ]);
    find.mockResolvedValue({
      docs: [
        { berlinerisch: "Aasen", id: 7, slug: "aasen" },
        { berlinerisch: "Wa", id: 8, slug: "wa" },
      ],
    });
    // The failed load above is not cached: this one runs fresh.
    const ranks = await getTrendRanks();
    expect(trending).toHaveBeenCalledWith(expect.anything(), {
      days: 7,
      limit: 50,
      type: "viewed",
    });
    expect([...ranks]).toEqual([
      ["aasen", 1],
      ["wa", 2],
    ]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("1 ranked words no longer visible"));
    warn.mockRestore();
  });
});
