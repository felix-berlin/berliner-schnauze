import { beforeEach, describe, expect, it, vi } from "vitest";

const { trending } = vi.hoisted(() => ({ trending: vi.fn() }));
vi.mock("@services/cache.ts", () => ({ ttl: (_ms: number, fn: unknown) => fn }));
vi.mock("@services/payload.ts", () => ({ getPayloadClient: async () => ({}) }));
vi.mock("payload-app/word-stats", () => ({ trending }));
vi.mock("@utils/reportError.ts", () => ({ reportError: vi.fn() }));

import { getWordTrend } from "@services/payload/wordTrend.ts";
import { reportError } from "@utils/reportError.ts";

describe("getWordTrend", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns undefined and reports when the stats fail", async () => {
    const boom = new Error("db down");
    trending.mockRejectedValue(boom);
    expect(await getWordTrend(1)).toBeUndefined();
    expect(reportError).toHaveBeenCalledWith(boom);
  });

  it("ranks the ten most viewed words of the last 7 days", async () => {
    trending.mockResolvedValue([
      { views: 10, word: 5 },
      { views: 4, word: 8 },
    ]);
    expect(await getWordTrend(5)).toEqual({ rank: 1 });
    expect(await getWordTrend(8)).toEqual({ rank: 2 });
    expect(await getWordTrend(6)).toBeUndefined();
    expect(trending).toHaveBeenCalledWith(expect.anything(), {
      days: 7,
      limit: 10,
      type: "viewed",
    });
  });
});
