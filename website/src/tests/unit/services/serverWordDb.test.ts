import type { SearchEntry } from "@lib/search/types";

import { beforeEach, describe, expect, it, vi } from "vitest";

const { buildWordDb } = vi.hoisted(() => ({ buildWordDb: vi.fn() }));
vi.mock("@services/wordSearchDb.ts", () => ({ buildWordDb }));

import { getServerWordDb } from "@services/serverWordDb.ts";

const entries = () => [{ slug: "aal" }] as SearchEntry[];

describe("getServerWordDb", () => {
  beforeEach(() => buildWordDb.mockReset());

  it("builds once per entries array, also for callers at the same time, and again for a new array", async () => {
    buildWordDb.mockResolvedValueOnce("db1").mockResolvedValueOnce("db2");
    const list = entries();
    expect(await Promise.all([getServerWordDb(list), getServerWordDb(list)])).toEqual([
      "db1",
      "db1",
    ]);
    expect(await getServerWordDb(list)).toBe("db1");
    expect(buildWordDb).toHaveBeenCalledOnce();
    expect(await getServerWordDb(entries())).toBe("db2");
  });

  it("retries after a failed build", async () => {
    buildWordDb.mockRejectedValueOnce(new Error("broken")).mockResolvedValueOnce("db");
    const list = entries();
    await expect(getServerWordDb(list)).rejects.toThrow("broken");
    expect(await getServerWordDb(list)).toBe("db");
  });
});
