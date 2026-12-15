import type { Media } from "payload-app";

import { processArticleBlocks, slugify, stripTags } from "@utils/article";
import { describe, expect, it, vi } from "vitest";

vi.mock("astro:env/server", () => ({ PAYLOAD_SERVER_URL: "https://cms.example:3001" }));

const image = {
  alt: '<a href="https://amzn.to/3xyz123" rel="sponsored">Bild</a>',
  createdAt: "",
  id: 1,
  updatedAt: "",
  url: "https://cms.example/bild.png",
} satisfies Media;

const html = (blocks: ReturnType<typeof processArticleBlocks>["parts"]) =>
  blocks.map((p) => (typeof p.block === "string" ? p.block : "[img]")).join("");

describe("slugify", () => {
  it("transliterates German umlauts and drops punctuation", () => {
    expect(slugify("Französisch: das Erbe der Hugenotten")).toBe(
      "franzoesisch-das-erbe-der-hugenotten",
    );
    expect(slugify("Straße & Größe")).toBe("strasse-groesse");
  });
});

describe("stripTags", () => {
  it("never leaves angle brackets from crafted markup", () => {
    expect(stripTags("<<b>script>x")).toBe("scriptx");
  });
});

describe("processArticleBlocks", () => {
  it("gives every h2 an id and builds the contents without the Quellen heading", () => {
    const { parts, toc } = processArticleBlocks([
      "<h2>Erstens</h2>",
      "<h2>Fazit</h2>",
      "<h2>Fazit</h2>",
      '<h2 id="eigen">Eigen</h2>',
      "<h2>Quellen</h2>",
    ]);
    expect(toc).toEqual([
      { id: "erstens", text: "Erstens" },
      { id: "fazit", text: "Fazit" },
      { id: "fazit-2", text: "Fazit" },
      { id: "eigen", text: "Eigen" },
    ]);
    expect(html(parts)).toContain('<h2 id="erstens">Erstens</h2>');
    expect(html(parts)).not.toContain("Quellen");
  });

  it("falls back to a generic slug for a heading without letters", () => {
    expect(processArticleBlocks(["<h2>!!!</h2>"]).toc[0]?.id).toBe("abschnitt");
  });

  it("lifts the Quellen list out of the body into numbered sources", () => {
    const { parts, sources } = processArticleBlocks([
      "<p>Text</p>",
      "<h2>Quellen</h2>",
      '<ol><li>Zeitung: <i>Ein Artikel</i>. <a href="https://example.org/a">example.org/a</a></li><li>Nur Text</li></ol>',
      "<h2>Danach</h2>",
    ]);
    expect(sources).toEqual([
      {
        href: "https://example.org/a",
        html: 'Zeitung: <i>Ein Artikel</i>. <a href="https://example.org/a">example.org/a</a>',
        n: 1,
        name: "Zeitung: Ein Artikel",
        sponsored: false,
      },
      { html: "Nur Text", n: 2, name: "Nur Text", sponsored: false },
    ]);
    expect(html(parts)).toBe('<p>Text</p><h2 id="danach">Danach</h2>');
  });

  it("links bare URLs and cuts the margin name before an explanation in parentheses", () => {
    const { sources } = processArticleBlocks([
      "<h2>Quellen</h2>",
      "<ol><li>Blatt: <em>Titel &amp; Co</em> (Erklärung, mit Komma). https://example.org/x/!1/</li></ol>",
    ]);
    expect(sources[0]).toMatchObject({
      href: "https://example.org/x/!1/",
      name: "Blatt: Titel & Co",
    });
    expect(sources[0]?.html).toContain(
      '<a href="https://example.org/x/!1/">https://example.org/x/!1/</a>',
    );
  });

  it("reads Quellen paragraphs with a leading [n] as sources", () => {
    const { sources } = processArticleBlocks(["<h2>Quellen</h2>", "<p>[1] Ein Buch</p>"]);
    expect(sources.map((s) => s.name)).toEqual(["Ein Buch"]);
  });

  it("turns footnote links into superscript links to #q<n> and notes them per block", () => {
    const { parts } = processArticleBlocks([
      '<p>Satz.<sup><a href="#quelle-3">[3]</a></sup> Noch <a href="#quelle-1">[1]</a> und <a href="#quelle-3">[3]</a></p>',
      "<p>Ohne</p>",
    ]);
    expect(parts[0]?.notes).toEqual([3, 1]);
    expect(parts[1]?.notes).toEqual([]);
    expect(parts[0]?.block).toContain('<sup><a href="#q3" aria-label="Quelle 3">3</a></sup>');
    expect(parts[0]?.block).not.toContain("<sup><sup>");
  });

  it("marks word links and collects their slugs once, in order", () => {
    const { parts, wordSlugs } = processArticleBlocks([
      '<p><a href="/wort/bulette">Bulette</a> und <a href="https://berliner-schnauze.wtf/wort/kiez/">Kiez</a></p>',
      '<p><a href="/wort/bulette">nochmal</a> <a href="/magazin/x">kein Wort</a></p>',
    ]);
    expect(wordSlugs).toEqual(["bulette", "kiez"]);
    expect(parts[0]?.block).toContain('<a href="/wort/kiez" data-word="kiez">');
    expect(parts[1]?.block).not.toContain('data-word="x"');
  });

  it("rewrites CMS-absolute links to root-relative ones", () => {
    const { parts } = processArticleBlocks([
      '<p><a href="https://cms.example:3001/wort/abjang">a</a></p>',
    ]);
    expect(parts[0]?.block).toContain('href="/wort/abjang" data-word="abjang"');
  });

  it("keeps images as image parts", () => {
    expect(processArticleBlocks([image]).parts).toEqual([{ block: image, notes: [] }]);
  });

  describe("affiliate links (SPEC F)", () => {
    it("adds rel, new tab, the notice reference, the external symbol and the Anzeige label", () => {
      const { hasAffiliateLinks, parts } = processArticleBlocks([
        '<p><a href="https://amzn.to/1" rel="sponsored noopener noreferrer" target="_blank">Buch</a></p>',
      ]);
      expect(hasAffiliateLinks).toBe(true);
      expect(parts[0]?.block).toMatch(
        /^<p><a href="https:\/\/amzn.to\/1" rel="sponsored nofollow" target="_blank" aria-describedby="anzeige">Buch<svg[^]*<\/svg><\/a><span class="ad-tag">Anzeige<\/span><\/p>$/,
      );
    });

    it("is off without a sponsored link, even to amazon", () => {
      const { hasAffiliateLinks, parts } = processArticleBlocks([
        '<p><a href="https://www.amazon.de/dp/1">hier</a></p>',
        image,
      ]);
      expect(hasAffiliateLinks).toBe(false);
      expect(parts[0]?.block).not.toContain("Anzeige");
    });

    it("counts a sponsored source and labels it", () => {
      const { hasAffiliateLinks, sources } = processArticleBlocks([
        "<h2>Quellen</h2>",
        '<ul><li><a href="https://amzn.to/2" rel="sponsored">Wörterbuch</a></li></ul>',
      ]);
      expect(hasAffiliateLinks).toBe(true);
      expect(sources[0]).toMatchObject({ name: "Wörterbuch", sponsored: true });
      expect(sources[0]?.html).toContain('<span class="ad-tag">Anzeige</span>');
    });
  });

  it("does not change the cached blocks it is given", () => {
    const blocks = ['<p><a href="#quelle-1">[1]</a></p>'];
    processArticleBlocks(blocks);
    expect(blocks).toEqual(['<p><a href="#quelle-1">[1]</a></p>']);
  });
});
