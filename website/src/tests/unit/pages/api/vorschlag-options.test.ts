import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchAllThemen, logRouteError } = vi.hoisted(() => ({
  fetchAllThemen: vi.fn(),
  logRouteError: vi.fn(),
}));
vi.mock("@services/payload/themen.ts", () => ({ fetchAllThemen }));
vi.mock("@utils/logError.ts", () => ({ logRouteError }));

import type { APIContext } from "astro";

import { GET } from "@/pages/api/vorschlag-options.ts";

const get = () => GET({} as unknown as APIContext);

beforeEach(() => {
  fetchAllThemen.mockReset();
  logRouteError.mockReset();
});

describe("GET /api/vorschlag-options", () => {
  it("lists only topics that hold words, with name and slug, cacheable for five minutes", async () => {
    fetchAllThemen.mockResolvedValue([
      { count: 3, name: "Essen", slug: "essen" },
      { count: 0, name: "Leer", slug: "leer" },
    ]);
    const res = (await get()) as Response;
    expect(await res.json()).toEqual({ themen: [{ name: "Essen", slug: "essen" }] });
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=300");
  });

  it("answers 502 without caching when the topics cannot be loaded", async () => {
    fetchAllThemen.mockRejectedValue(new Error("db down"));
    const res = (await get()) as Response;
    expect(res.status).toBe(502);
    expect(res.headers.get("Cache-Control")).toBeNull();
    expect(logRouteError).toHaveBeenCalledWith("vorschlag-options", expect.any(Error));
  });
});
