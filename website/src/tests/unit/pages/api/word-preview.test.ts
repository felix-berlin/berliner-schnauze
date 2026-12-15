import type { APIContext } from "astro";

import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchWordBySlug } = vi.hoisted(() => ({ fetchWordBySlug: vi.fn() }));
vi.mock("@services/payload/words.ts", () => ({
  fetchWordBySlug,
  translationTexts: (word: { translations: string[] }) => word.translations,
}));

import { GET } from "@/pages/api/word-preview.ts";

const get = (qs: string) =>
  GET({
    url: new URL(`https://berliner-schnauze.wtf/api/word-preview${qs}`),
  } as unknown as APIContext) as Promise<Response>;

// An invented word.
const word = {
  berlinerisch: "Testwort",
  berlinerischAudio: [
    { audio: { url: "" } },
    { audio: { url: "https://cms.example/testwort.mp3" } },
  ],
  translations: ["Probe"],
  wordTypes: [{ name: "Substantiv" }],
};

beforeEach(() => fetchWordBySlug.mockReset());

describe("GET /api/word-preview (SPEC F)", () => {
  it("returns word, type, translation and the first audio with a url, cached", async () => {
    fetchWordBySlug.mockResolvedValue(word);
    const res = await get("?slug=testwort");
    expect(fetchWordBySlug).toHaveBeenCalledWith("testwort");
    expect(await res.json()).toEqual({
      audio: "https://cms.example/testwort.mp3",
      translation: "Probe",
      type: "Substantiv",
      word: "Testwort",
    });
    expect(res.headers.get("Cache-Control")).toBeTruthy();
  });

  it("leaves out empty fields", async () => {
    fetchWordBySlug.mockResolvedValue({
      ...word,
      berlinerischAudio: [],
      translations: [],
      wordTypes: [],
    });
    expect(await (await get("?slug=testwort")).json()).toEqual({ word: "Testwort" });
  });

  it("answers 404 for an unknown or missing slug", async () => {
    fetchWordBySlug.mockResolvedValue(null);
    expect((await get("?slug=gibtsnich")).status).toBe(404);
    expect((await get("")).status).toBe(404);
  });
});
