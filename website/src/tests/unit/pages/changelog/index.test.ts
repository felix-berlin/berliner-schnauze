import { beforeAll, describe, expect, it, vi } from "vitest";

import { createAstroRender } from "../../helpers";

vi.mock("@layouts/Layout.astro", async () => {
  const { default: MockLayout } = await import("../../helpers/MockLayout.astro");
  return { default: MockLayout };
});

const entry = (
  version: string,
  releaseDate: string,
  title: string,
  description: string | null,
) => ({
  description,
  html: "",
  id: Number(version.replaceAll(".", "")),
  lede: "",
  releaseDate,
  slug: version,
  tech: null,
  title,
  version,
});

vi.mock("@services/payload/changelogs.ts", () => ({
  // The service returns newest first.
  fetchAllChangelogs: vi.fn(async () => [
    entry("6.0.0", "2026-11-30", "Version 6.0.0: Die Suche ist neu", "Komplett neue Suche."),
    entry("5.2.1", "2026-11-28", "Trends auf der Startseite (Version 5.2.1)", "Patch-Einzeiler."),
    entry("5.2.0", "2026-10-27", "Vorschläge landen im Wort (Version 5.2.0)", "Unterversion."),
    entry("3.22.0", "2025-12-20", "Alt und gut (Version 3.22.0)", "Älter."),
    entry("3.3.0", "2025-01-04", "Ganz alt (Version 3.3.0)", null),
  ]),
}));

describe("changelog/index.astro", () => {
  let html: string;

  beforeAll(async () => {
    const { default: Page } = await import("@/pages/changelog/index.astro");
    html = await (await createAstroRender(Page))({});
  }, 30_000);

  it("renders the head: title, intro, year navigation and the hidden switch", () => {
    expect(html).toMatch(/<h1[^>]*>Was ist neu<\/h1>/);
    expect(html).toContain("Ick schreib hier rein, was sich für dich ändert.");
    expect(html).toMatch(/<nav[^>]*aria-label="Jahre"/);
    expect(html).toMatch(
      /aria-current="location"[^>]*href="#j2026"|href="#j2026"[^>]*aria-current="location"/,
    );
    expect(html).toMatch(/<button[^>]*role="switch"/);
    expect(html).toMatch(/aria-checked="false"/);
  });

  it("opens the newest year as a section with count and months", () => {
    expect(html).toMatch(/<section[^>]*id="j2026"/);
    expect(html).toContain("3 Versionen");
    expect(html).toMatch(/<h3[^>]*>November<\/h3>/);
    expect(html).toMatch(/<h3[^>]*>Oktober<\/h3>/);
  });

  it("renders entries with version, title without its number, day only and a jump id", () => {
    expect(html).toContain('id="v6.0.0"');
    expect(html).toContain('href="/changelog/6.0.0"');
    expect(html).toContain(">Die Suche ist neu</a>");
    expect(html).not.toContain("(Version 5.2.1)");
    expect(html).toMatch(/datetime="2026-11-30"[^>]*>\s*30\.\s*</);
  });

  it("marks the three version kinds and leaves the one-liner off patches", () => {
    expect(html).toMatch(/data-kind="major"[^>]*id="v6.0.0"/);
    expect(html).toMatch(/data-kind="minor"[^>]*id="v5.2.0"/);
    expect(html).toMatch(/data-kind="patch"[^>]*id="v5.2.1"/);
    expect(html).toContain("Komplett neue Suche.");
    expect(html).toContain("Unterversion.");
    expect(html).not.toContain("Patch-Einzeiler.");
  });

  it("renders older years as closed details with count and version span", () => {
    expect(html).toContain("Ältere Jahre");
    expect(html).toMatch(/<details[^>]*id="j2025"/);
    expect(html).not.toMatch(/<details[^>]*id="j2025"[^>]*open/);
    expect(html).toContain("2 Versionen, von 3.3.0 bis 3.22.0");
    expect(html).toContain('href="/changelog/3.3.0"');
  });

  it("keeps the newest version first", () => {
    expect(html.indexOf("/changelog/6.0.0")).toBeLessThan(html.indexOf("/changelog/5.2.1"));
  });
});
