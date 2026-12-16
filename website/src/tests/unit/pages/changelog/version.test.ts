import { describe, expect, it, beforeAll, vi } from "vitest";

import { createAstroRender } from "../../helpers";

const { mockEntry, previewDraft } = vi.hoisted(() => ({
  mockEntry: {
    description: "Berliner oder Nicht-Spiel und Redesign.",
    html: "<h2>Spiel</h2><p>mock-content</p><hr>",
    id: 1,
    releaseDate: "2026-06-27",
    slug: "3.35.0",
    title: "Was ist neu in Version 3.35.0?",
    version: "3.35.0",
  },
  previewDraft: vi.fn(async () => undefined as unknown),
}));

vi.mock("@layouts/Layout.astro", async () => {
  const { default: MockLayout } = await import("../../helpers/MockLayout.astro");
  return { default: MockLayout };
});

vi.mock("@services/payload/changelogs.ts", () => ({
  fetchAllChangelogs: vi.fn(async () => [mockEntry]),
  fetchDraftChangelog: vi.fn(),
}));
vi.mock("@services/preview.ts", () => ({ previewDraft }));

describe("changelog/[version].astro — rendering", () => {
  let render: (props?: Record<string, unknown>, params?: Record<string, string>) => Promise<string>;

  beforeAll(async () => {
    const { default: Page } = await import("@/pages/changelog/[version].astro");
    render = await createAstroRender(Page);
  }, 30_000);

  it("does not render an entry for an unknown version", async () => {
    const result = await render({}, { version: "9.9.9" }).catch(() => "");
    expect(result).not.toContain("c-user-changelog__content");
  });

  it("renders the .c-user-changelog article", async () => {
    const result = await render({}, { version: "3.35.0" });
    expect(result).toContain("c-user-changelog");
  });

  it("renders the entry title in an h1", async () => {
    const result = await render({}, { version: "3.35.0" });
    expect(result).toContain("Was ist neu in Version 3.35.0?");
    expect(result).toMatch(/<h1/);
  });

  it("renders a time element with the releaseDate as datetime", async () => {
    const result = await render({}, { version: "3.35.0" });
    expect(result).toContain('datetime="2026-06-27"');
  });

  it("renders the date formatted in German locale", async () => {
    const result = await render({}, { version: "3.35.0" });
    expect(result).toContain("27.");
    expect(result).toContain("Juni");
    expect(result).toContain("2026");
  });

  it("renders the content wrapper .c-user-changelog__content", async () => {
    const result = await render({}, { version: "3.35.0" });
    expect(result).toContain("c-user-changelog__content");
  });

  it("renders the mocked entry content", async () => {
    const result = await render({}, { version: "3.35.0" });
    expect(result).toContain("mock-content");
  });

  it("renders the latest draft for an editor with a preview cookie", async () => {
    previewDraft.mockResolvedValueOnce({ ...mockEntry, title: "Entwurfstitel (Version 3.35.0)" });
    const result = await render({}, { version: "3.35.0" });
    expect(result).toContain("Entwurfstitel (Version 3.35.0)");
  });

  it("renders an entry without description", async () => {
    previewDraft.mockResolvedValueOnce({
      ...mockEntry,
      description: null,
      title: "Ohne Beschreibung",
    });
    const result = await render({}, { version: "3.35.0" });
    expect(result).toContain("Ohne Beschreibung");
  });
});
