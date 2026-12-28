import type { APIContext } from "astro";

import { beforeEach, describe, expect, it, vi } from "vitest";

const { renderTitleCard } = vi.hoisted(() => ({ renderTitleCard: vi.fn() }));

vi.mock("@services/ogImage.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@services/ogImage.ts")>()),
  renderTitleCard,
}));
vi.mock("astro:env/server", () => ({ IMAGOR_HOST: "https://img.example", IMAGOR_SECRET: "x" }));
vi.mock("@services/payload/changelogs.ts", () => ({
  fetchAllChangelogs: vi.fn(async () => [
    {
      releaseDate: "2026-11-28",
      title: 'Neu: "Trends" und Zeitstempel (Version 5.2.1)',
      version: "5.2.1",
    },
  ]),
}));

const { GET } = await import("@/pages/og/changelog/[version].ts");
const call = (version: string | undefined) => GET({ params: { version } } as unknown as APIContext);

beforeEach(() => {
  renderTitleCard.mockReset().mockResolvedValue(new Uint8Array([0x89, 0x50]));
});

describe("/og/changelog/<version>.png", () => {
  it("renders „Version x.y.z“ and the title as a png", async () => {
    const response = await call("5.2.1.png");
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/png");
    // Without the version the CMS title repeats, and with German quotes.
    expect(renderTitleCard).toHaveBeenCalledWith("Neu: „Trends“ und Zeitstempel", "Version 5.2.1");
  });

  it("answers 404 for an unknown version or a path without .png", async () => {
    expect((await call("9.9.9.png")).status).toBe(404);
    expect((await call("5.2.1")).status).toBe(404);
    expect(renderTitleCard).not.toHaveBeenCalled();
  });
});
