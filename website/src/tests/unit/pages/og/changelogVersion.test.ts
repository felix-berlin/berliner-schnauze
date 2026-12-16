import type { APIContext } from "astro";

import { beforeEach, describe, expect, it, vi } from "vitest";

const { renderOgImage } = vi.hoisted(() => ({ renderOgImage: vi.fn() }));

vi.mock("@services/ogImage.ts", () => ({ renderOgImage }));
vi.mock("astro:env/server", () => ({ IMAGOR_HOST: "https://img.example", IMAGOR_SECRET: "x" }));
vi.mock("@services/payload/changelogs.ts", () => ({
  fetchAllChangelogs: vi.fn(async () => [
    {
      releaseDate: "2026-11-28",
      title: "Trends und Zeitstempel",
      version: "5.2.1",
    },
  ]),
}));

const { GET } = await import("@/pages/og/changelog/[version].ts");
const call = (version: string | undefined) => GET({ params: { version } } as unknown as APIContext);

beforeEach(() => {
  renderOgImage.mockReset().mockResolvedValue(new Uint8Array([0x89, 0x50]));
});

describe("/og/changelog/<version>.png", () => {
  it("renders „Version x.y.z“ and the title as a png", async () => {
    const response = await call("5.2.1.png");
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("image/png");
    expect(renderOgImage).toHaveBeenCalledWith(
      expect.objectContaining({ description: "Trends und Zeitstempel", title: "Version 5.2.1" }),
    );
  });

  it("renders a version once and serves the memo after that", async () => {
    await call("5.2.1.png");
    await call("5.2.1.png");
    // At most one render for both calls (none when an earlier test already filled the memo).
    expect(renderOgImage.mock.calls.length).toBeLessThanOrEqual(1);
  });

  it("answers 404 for an unknown version or a path without .png", async () => {
    expect((await call("9.9.9.png")).status).toBe(404);
    expect((await call("5.2.1")).status).toBe(404);
    expect(renderOgImage).not.toHaveBeenCalled();
  });
});
