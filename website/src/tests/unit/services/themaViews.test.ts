import { beforeEach, describe, expect, it, vi } from "vitest";

// fetchWordViews with the real ttl memo: a failed stats load must not stick for the hour (review of PR #2061).
const { trending } = vi.hoisted(() => ({ trending: vi.fn() }));
vi.mock("@services/payload.ts", () => ({
  getPayloadClient: () => Promise.resolve({}),
  siteRead: () => ({}),
}));
vi.mock("@services/payload/words.ts", () => ({ fetchAllWords: vi.fn() }));
vi.mock("@services/payload/site.ts", () => ({ fetchAffiliateData: vi.fn() }));
vi.mock("payload-app/word-stats", () => ({ trending }));
vi.mock("@utils/reportError.ts", () => ({ reportError: vi.fn() }));

import { fetchWordViews } from "@services/payload/themen.ts";

beforeEach(() => vi.clearAllMocks());

describe("fetchWordViews", () => {
  it("is empty while the stats fail and loads them on the next call", async () => {
    trending.mockRejectedValueOnce(new Error("stats down"));
    trending.mockResolvedValueOnce([{ views: 9, word: 1 }]);
    expect((await fetchWordViews()).size).toBe(0);
    expect(await fetchWordViews()).toEqual(new Map([[1, 9]]));
    expect(await fetchWordViews()).toEqual(new Map([[1, 9]]));
    expect(trending).toHaveBeenCalledTimes(2);
  });
});
