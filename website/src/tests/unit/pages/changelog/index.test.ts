import { describe, expect, it, beforeAll, vi } from "vitest";

import { createAstroRender } from "../../helpers";

vi.mock("@layouts/Layout.astro", async () => {
  const { default: MockLayout } = await import("../../helpers/MockLayout.astro");
  return { default: MockLayout };
});

vi.mock("@services/payload/changelogs.ts", () => ({
  // The service returns newest first.
  fetchAllChangelogs: vi.fn(async () => [
    {
      description: "Neueste Version.",
      html: "",
      id: 2,
      releaseDate: "2026-07-01",
      slug: "3.36.0",
      title: "Was ist neu in Version 3.36.0?",
      version: "3.36.0",
    },
    {
      description: "Berliner oder Nicht-Spiel und Redesign.",
      html: "",
      id: 1,
      releaseDate: "2026-06-27",
      slug: "3.35.0",
      title: "Was ist neu in Version 3.35.0?",
      version: "3.35.0",
    },
  ]),
}));

describe("changelog/index.astro", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;

  beforeAll(async () => {
    const { default: Page } = await import("@/pages/changelog/index.astro");
    render = await createAstroRender(Page);
  }, 30_000);

  it("renders the .c-changelog-overview container", async () => {
    const result = await render({});
    expect(result).toContain("c-changelog-overview");
  });

  it("renders the page heading", async () => {
    const result = await render({});
    expect(result).toContain("Was ist neu?");
  });

  it("renders links to each changelog version", async () => {
    const result = await render({});
    expect(result).toContain('href="/changelog/3.35.0"');
    expect(result).toContain('href="/changelog/3.36.0"');
  });

  it("renders each entry title as link text", async () => {
    const result = await render({});
    expect(result).toContain("Was ist neu in Version 3.35.0?");
    expect(result).toContain("Was ist neu in Version 3.36.0?");
  });

  it("renders time elements with correct datetime attributes", async () => {
    const result = await render({});
    expect(result).toContain('datetime="2026-06-27"');
    expect(result).toContain('datetime="2026-07-01"');
  });

  it("sorts entries newest-first (3.36.0 before 3.35.0)", async () => {
    const result = await render({});
    const idx36 = result.indexOf("/changelog/3.36.0");
    const idx35 = result.indexOf("/changelog/3.35.0");
    expect(idx36).toBeLessThan(idx35);
  });

  it("renders entry descriptions", async () => {
    const result = await render({});
    expect(result).toContain("Berliner oder Nicht-Spiel und Redesign.");
  });

  it("renders list items with class .c-changelog-overview__item", async () => {
    const result = await render({});
    expect(result).toContain("c-changelog-overview__item");
  });
});
