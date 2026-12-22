// @vitest-environment node
import { JSDOM } from "jsdom";
import { describe, expect, it, vi } from "vitest";

import NotFound from "@/pages/404.astro";
import LegalPage from "@/pages/[legalPages].astro";

import { createAstroRender } from "../helpers/astro";

const { fetchPageBySlug, getSearchIndexEntries } = vi.hoisted(() => ({
  fetchPageBySlug: vi.fn(),
  getSearchIndexEntries: vi.fn(),
}));
vi.mock("@layouts/Layout.astro", () => import("../helpers/layoutStub"));
vi.mock("@services/payload/pages.ts", () => ({ fetchPageBySlug }));
vi.mock("@services/payload/footerWords.ts", () => ({
  fetchFooterData: vi.fn().mockResolvedValue({ wordCount: 0, words: [] }),
}));
vi.mock("@/pages/api/search/index.json.ts", () => ({ getSearchIndexEntries }));

const documentOf = (html: string) => new JSDOM(html).window.document;

const renderLegal = async (slug: string, contentHtml: string, image?: { url: string }) => {
  fetchPageBySlug.mockResolvedValue({ contentHtml, image, meta: {}, slug, title: slug });
  const render = await createAstroRender(LegalPage);
  return documentOf(
    await render({}, { legalPages: slug }, new Request(`https://example.org/${slug}`)),
  );
};

describe("404 page", () => {
  it("offers the words the search finds", async () => {
    getSearchIndexEntries.mockResolvedValue([
      {
        form: { length: 5, soundex: "", syllables: 2 },
        slug: "aasen",
        wordProperties: { berlinerisch: "aasen", translations: ["verschwenden"] },
      },
    ]);
    const render = await createAstroRender(NotFound);
    const page = documentOf(
      await render({}, undefined, new Request("https://example.org/wort/aasem")),
    );
    expect(page.querySelector(".suggestions a")?.getAttribute("href")).toBe("/wort/aasen");
  });

  it("stays a 404 page when the search fails, and names no count it does not have", async () => {
    getSearchIndexEntries.mockRejectedValue(new Error("db"));
    const render = await createAstroRender(NotFound);
    const page = documentOf(
      await render({}, undefined, new Request("https://example.org/wort/aasem")),
    );
    expect(page.querySelector("h1")?.textContent).toContain("„aasem“ kenn ick nich.");
    expect(page.querySelector(".suggestions")).toBeNull();
    expect(page.querySelector(".sign nav")?.textContent).toContain("alle Wörter von A bis Z");
  });
});

describe("legal pages", () => {
  it("still have the switch, once, at the end of a privacy text without a Matomo section", async () => {
    const page = await renderLegal("datenschutz", '<h2 id="1-a">1. A</h2><p>x</p>');
    expect(page.querySelectorAll("#matomo-opt-out")).toHaveLength(1);
    expect(page.querySelector(".text > section ~ #matomo-opt-out")).not.toBeNull();
    expect(page.querySelector('nav[aria-label="Inhalt"]')).toBeNull();
  });

  it("draw contents, short card, rights link and the switch inside its section", async () => {
    const titles = ["A", "Das Wichtigste in Kürze", "Matomo", "Deine Rechte"];
    const ids = ["1-a", "2-das-wichtigste-in-kuerze", "3-matomo", "4-deine-rechte"];
    const html = titles.map((title, i) => `<h2 id="${ids[i]}">${i + 1}. ${title}</h2><p>x</p>`);
    const page = await renderLegal("datenschutz", `${html.join("")}<p>Stand: 2026</p>`);
    expect(page.querySelectorAll(".js-legal-toc a")).toHaveLength(4);
    expect(page.querySelector(".stand")?.textContent).toBe("Stand: 2026");
    expect(page.querySelector('a[href="#4-deine-rechte"]')).not.toBeNull();
    expect(page.querySelector("section.short h2")?.id).toBe("2-das-wichtigste-in-kuerze");
    expect(page.querySelector("#matomo-opt-out")?.closest("section")?.querySelector("h2")?.id).toBe(
      "3-matomo",
    );
  });

  it("show the imprint with its Stand line and picture, and no switch", async () => {
    const page = await renderLegal("impressum", "<p>Anschrift</p><p>Stand: 2026</p>", {
      url: "https://cms.berliner-schnauze.wtf/api/media/file/kasten.png",
    });
    expect(page.querySelector(".stand")?.textContent).toBe("Stand: 2026");
    expect(page.querySelector("figure img")?.getAttribute("alt")).toContain("Hofbriefkasten");
    expect(page.querySelector("#matomo-opt-out")).toBeNull();
  });
});
