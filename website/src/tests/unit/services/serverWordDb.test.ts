import { describe, expect, it, vi } from "vitest";

const { buildWordDb, getSearchIndexEntries } = vi.hoisted(() => ({
  buildWordDb: vi.fn(),
  getSearchIndexEntries: vi.fn(),
}));
vi.mock("@services/wordSearchDb.ts", () => ({ buildWordDb }));
vi.mock("@/pages/api/search/index.json.ts", () => ({ getSearchIndexEntries }));

import { getServerWordDb } from "@services/serverWordDb.ts";

describe("getServerWordDb", () => {
  it("builds the db from the search index entries and memoizes it", async () => {
    const entries = [{ slug: "aal" }];
    getSearchIndexEntries.mockResolvedValue(entries);
    buildWordDb.mockResolvedValue("db");

    expect(await getServerWordDb()).toEqual({ db: "db", entries });
    await getServerWordDb();
    expect(buildWordDb).toHaveBeenCalledOnce();
    expect(buildWordDb).toHaveBeenCalledWith(entries);
  });
});
