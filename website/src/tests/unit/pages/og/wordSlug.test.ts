import type { APIContext } from "astro";

import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchWordBySlug, renderWordCard } = vi.hoisted(() => ({
  fetchWordBySlug: vi.fn(),
  renderWordCard: vi.fn(),
}));

vi.mock("@services/ogImage.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@services/ogImage.ts")>()),
  renderWordCard,
}));
vi.mock("@services/payload/words.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@services/payload/words.ts")>()),
  fetchWordBySlug,
}));

import { GET } from "@/pages/og/[wordSlug].ts";

const call = (wordSlug: string | undefined) =>
  GET({ params: { wordSlug } } as unknown as APIContext);

beforeEach(() => {
  vi.clearAllMocks();
  renderWordCard.mockResolvedValue(new Uint8Array([0x89, 0x50]));
  const words = [
    {
      article: "der",
      berlinerisch: "Atze",
      examples: [{ example: "meene Atze" }, { example: "noch eine" }],
      slug: "atze",
      translations: [{ translation: "Bruder" }, { translation: "" }, { translation: "Freund" }],
    },
    { berlinerisch: "Nischt", examples: [], slug: "nischt", translations: [] },
  ];
  fetchWordBySlug.mockImplementation(async (slug: string) => words.find((w) => w.slug === slug));
});

describe("og/[wordSlug] route", () => {
  it("renders the word with article, meanings and its first example as a png", async () => {
    const res = await call("atze.png");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/png");
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=86400");
    expect([...new Uint8Array(await res.arrayBuffer())]).toEqual([0x89, 0x50]);
    expect(renderWordCard).toHaveBeenCalledWith({
      article: "der",
      example: "meene Atze",
      meanings: ["Bruder", "Freund"],
      word: "Atze",
    });
  });

  it("renders a word without meaning and example", async () => {
    await call("nischt.png");
    expect(renderWordCard).toHaveBeenCalledWith({ meanings: [], word: "Nischt" });
  });

  it.each([["doesnotexist.png"], ["atze"], [undefined]])(
    "answers 404 for %s, leaving the cache policy to the middleware (no-store)",
    async (slug) => {
      const res = await call(slug);
      expect(res.status).toBe(404);
      expect(res.headers.has("Cache-Control")).toBe(false);
      expect(renderWordCard).not.toHaveBeenCalled();
    },
  );
});
