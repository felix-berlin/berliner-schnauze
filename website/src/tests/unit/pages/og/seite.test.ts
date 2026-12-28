import type { APIContext } from "astro";

import { beforeEach, describe, expect, it, vi } from "vitest";

const { renderTitleCard } = vi.hoisted(() => ({ renderTitleCard: vi.fn() }));

vi.mock("@services/ogImage.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@services/ogImage.ts")>()),
  renderTitleCard,
}));
vi.mock("@services/payload/themen.ts", () => ({
  fetchAllThemen: vi.fn(async () => [
    { count: 3, name: "Essen & Trinken", slug: "essen-trinken" },
    { count: 3, h1: "Berliner Schimpfwörter", name: "Schimpfwörter", slug: "schimpfwoerter" },
    { count: 0, name: "Leer", slug: "leer" },
  ]),
}));

const { GET } = await import("@/pages/og/seite/[...card].ts");
const call = (card: string | undefined) => GET({ params: { card } } as unknown as APIContext);

beforeEach(() => {
  renderTitleCard.mockReset().mockResolvedValue(new Uint8Array([0x89, 0x50]));
});

describe("/og/seite/<card>.png", () => {
  it.each([
    ["standard.png", "Berliner Schnauze", "Wörterbuch für Berlinerisch"],
    ["spiel.png", "Berliner oder nich?", "Berliner Schnauze"],
    ["suche.png", "Wörter suchen", "Berliner Schnauze"],
    ["themen.png", "Berlinerisch nach Themen", "Berliner Schnauze"],
    ["themen/schimpfwoerter.png", "Berliner Schimpfwörter", "Berliner Schnauze"],
    ["themen/essen-trinken.png", "Essen & Trinken", "Berliner Schnauze"],
  ])("renders %s", async (card, title, below) => {
    const response = await call(card);
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/png");
    expect(renderTitleCard).toHaveBeenCalledWith(title, below);
  });

  it.each([
    ["quatsch.png"],
    ["toString.png"],
    ["themen/quatsch.png"],
    ["themen/leer.png"],
    ["standard"],
    [undefined],
  ])("answers 404 for %s", async (card) => {
    expect((await call(card)).status).toBe(404);
    expect(renderTitleCard).not.toHaveBeenCalled();
  });
});
