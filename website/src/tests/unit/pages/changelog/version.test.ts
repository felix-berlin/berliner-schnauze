import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { createAstroRender } from "../../helpers";

// The real call goes through the Imagor image service (its own tests); here the url echoes what the page asks for.
vi.mock("astro:assets", async (importOriginal) => ({
  ...(await importOriginal<typeof import("astro:assets")>()),
  getImage: vi.fn(
    async (o: {
      fit: string;
      format: string;
      height: number;
      position?: string;
      width: number;
      widths?: number[];
    }) => {
      const src = `https://img.example/${o.width}x${o.height}/${o.fit}/${o.position ?? "smart"}/${o.format}`;
      const widths = o.widths ?? [];
      return { src, srcSet: { attribute: widths.map((w) => `${src}@${w} ${w}w`).join(", ") } };
    },
  ),
}));

const { entries, previewDraft } = vi.hoisted(() => {
  const entry = (version: string, title: string, extra = {}) => ({
    description: `Einzeiler ${version}.`,
    html: "<h2>Neue Suche</h2><p>mock-content</p>",
    id: Number(version.replaceAll(".", "")),
    lede: "<p>Die Suche ist neu gebaut.</p>",
    releaseDate: "2026-11-30",
    slug: version,
    tech: { count: 5, html: "<ul><li>Index</li></ul>" },
    title,
    version,
    ...extra,
  });
  return {
    entries: [
      entry("6.0.0", "Die Suche ist neu", {
        heroImage: {
          alt: "Karteikasten mit Lupe",
          focalX: 50,
          focalY: 40,
          url: "https://cms.example/api/media/file/suche.png",
        },
        pages: [{ href: "/wort", text: "Zur neuen Suche" }],
      }),
      entry("5.2.1", "Trends und Zeitstempel", {
        heroImage: {
          alt: "",
          focalX: null,
          focalY: null,
          url: "https://cms.example/api/media/file/x.png",
        },
        tech: null,
      }),
      entry("5.2.0", "Vorschläge landen im Wort"),
    ],
    previewDraft: vi.fn(async () => undefined as unknown),
  };
});

vi.mock("@layouts/Layout.astro", async () => {
  const { default: MockLayout } = await import("../../helpers/MockSeoLayout.astro");
  return { default: MockLayout };
});
vi.mock("astro:env/server", () => ({
  IMAGOR_HOST: "https://img.example",
  IMAGOR_SECRET: "geheim",
}));
vi.mock("@services/payload/changelogs.ts", () => ({
  fetchAllChangelogs: vi.fn(async () => entries),
  fetchDraftChangelog: vi.fn(),
}));
vi.mock("@services/preview.ts", () => ({ previewDraft }));
// The generated CHANGELOG.md, compiled: 6.0.0 and 5.2.1 have commits, 5.2.0 has none.
vi.mock("../../../../../../CHANGELOG.md", () => ({
  compiledContent: async () =>
    [
      '<h1 id="changelog">Changelog</h1>',
      '<h1 id="600"><a href="https://example.test/compare/v5.2.1...v6.0.0">6.0.0</a> (2026-11-30)</h1>',
      '<h3 id="features">Features</h3><ul><li><strong>search:</strong> rebuild</li><li>second</li></ul>',
      '<h2 id="521"><a href="https://example.test/compare/v5.2.0...v5.2.1">5.2.1</a> (2026-11-20)</h2>',
      '<h3 id="bug-fixes">Bug Fixes</h3><ul><li>one fix</li></ul>',
    ].join("\n"),
}));

describe("changelog/[version].astro", () => {
  let render: (props?: Record<string, unknown>, params?: Record<string, string>) => Promise<string>;

  beforeAll(async () => {
    const { default: Page } = await import("@/pages/changelog/[version].astro");
    render = await createAstroRender(Page);
  }, 30_000);

  it("does not render an entry for an unknown version", async () => {
    const result = await render({}, { version: "9.9.9" }).catch(() => "");
    expect(result).not.toContain("detail-title");
  });

  it("renders the title without its number as h1 and the meta line below, no labels above", async () => {
    const result = await render({}, { version: "6.0.0" });
    expect(result).toMatch(/<h1[^>]*>Die Suche ist neu<\/h1>\s*<p class="meta"/);
    expect(result).toMatch(
      /Version 6\.0\.0, Hauptversion, <time datetime="2026-11-30">30\. November 2026<\/time>/,
    );
    // Only the breadcrumbs stand before the h1: no labels above the title.
    expect(result).toMatch(/<\/astro-breadcrumbs>[\s\S]*?<article class="detail">\s*<h1/);
  });

  it("leaves „Hauptversion“ off a patch", async () => {
    const result = await render({}, { version: "5.2.1" });
    expect(result).toMatch(/Version 5\.2\.1, <time/);
    expect(result).not.toContain("Hauptversion");
  });

  it("shows the title image only on a major version: 4:3 on mobile, 1731:908 on desktop", async () => {
    const major = await render({}, { version: "6.0.0" });
    expect(major).toMatch(
      /<source media="\(max-width: 807px\)" sizes="100vw" srcset="https:\/\/img\.example\/1170x878\/cover\/50% 40%\/avif@390 390w, [^"]+@585 585w, [^"]+@780 780w, [^"]+@1170 1170w"/,
    );
    expect(major).toMatch(
      /<img alt="Karteikasten mit Lupe" fetchpriority="high" height="908" sizes="min\(900px, 100vw\)" src="https:\/\/img\.example\/1800x944\/cover\/50% 40%\/avif" srcset="[^"]+@900 900w, [^"]+@1350 1350w, [^"]+@1800 1800w" width="1731">/,
    );
    const patch = await render({}, { version: "5.2.1" });
    expect(patch).not.toContain("<picture");
  });

  it("shares the title image of a major version and a generated card otherwise", async () => {
    const major = await render({}, { version: "6.0.0" });
    expect(major).toMatch(
      /content="https:\/\/img\.example\/1200x630\/cover\/50% 40%\/jpeg" property="og:image"/,
    );
    const patch = await render({}, { version: "5.2.1" });
    expect(patch).toMatch(/content="[^"]*\/og\/changelog\/5\.2\.1\.png" property="og:image"/);
  });

  it("renders the lede, the links to affected pages and the body", async () => {
    const result = await render({}, { version: "6.0.0" });
    expect(result).toContain("Die Suche ist neu gebaut.");
    expect(result).toMatch(
      /<a href="\/wort">\s*Zur neuen Suche\s*<span data-testid="icon-lucide-chevron-right"/,
    );
    expect(result).toContain("mock-content");
  });

  it("closes the technical section with its number of points", async () => {
    const result = await render({}, { version: "6.0.0" });
    const details = new JSDOM(result).window.document.querySelector("details")!;
    expect(details.open).toBe(false);
    const summary = details.querySelector(":scope > summary")!;
    expect(summary.textContent).toContain("Verbesserungen im Hintergrund");
    expect(summary.textContent).toContain("5 Punkte");
    expect(details.querySelector("li")?.textContent).toBe("Index");
  });

  it("lists the commits of the version below the notes, with their sections one level down", async () => {
    const result = await render({}, { version: "6.0.0" });
    const details = new JSDOM(result).window.document.querySelector("details")!;
    expect(details.querySelector(".commits-title")?.textContent).toBe("Alle Commits");
    expect(details.querySelector(".commits h4")?.textContent).toBe("Features");
    expect(details.querySelectorAll(".commits li")).toHaveLength(2);
    expect(details.querySelector(".commits")?.textContent).not.toContain("one fix");
  });

  it("shows only the commits, counted, when a version has no written notes", async () => {
    const result = await render({}, { version: "5.2.1" });
    const details = new JSDOM(result).window.document.querySelector("details")!;
    expect(details.querySelector(":scope > summary")?.textContent).toContain("1 Punkt");
    expect(details.querySelector(".commits li")?.textContent).toBe("one fix");
  });

  it("has no section for a version without notes and without commits", async () => {
    previewDraft.mockResolvedValueOnce({ ...entries[2], tech: null });
    expect(await render({}, { version: "5.2.0" })).not.toContain("<details");
  });

  it("links older and newer versions, dropping the missing one at the edges", async () => {
    const middle = await render({}, { version: "5.2.1" });
    expect(middle).toMatch(
      /href="\/changelog\/5\.2\.0" rel="prev">\s*<small>Ältere Version 5\.2\.0<\/small>\s*<b>Vorschläge landen im Wort<\/b>/,
    );
    expect(middle).toMatch(
      /href="\/changelog\/6\.0\.0" rel="next">\s*<small>Neuere Version 6\.0\.0<\/small>/,
    );
    const newest = await render({}, { version: "6.0.0" });
    expect(newest).toContain('rel="prev"');
    expect(newest).not.toContain('rel="next"');
    const oldest = await render({}, { version: "5.2.0" });
    expect(oldest).not.toContain('rel="prev"');
  });

  it("links back to the version on the overview", async () => {
    const result = await render({}, { version: "5.2.0" });
    expect(result).toContain('href="/changelog#v5.2.0"');
    expect(result).toContain("Alle Versionen");
  });

  it("renders the latest draft for an editor with a preview cookie", async () => {
    previewDraft.mockResolvedValueOnce({ ...entries[2], title: "Entwurfstitel" });
    const result = await render({}, { version: "5.2.0" });
    expect(result).toContain("Entwurfstitel");
  });

  it("renders an entry without description", async () => {
    previewDraft.mockResolvedValueOnce({
      ...entries[2],
      description: null,
      title: "Ohne Beschreibung",
    });
    const result = await render({}, { version: "5.2.0" });
    expect(result).toContain("Ohne Beschreibung");
  });
});
