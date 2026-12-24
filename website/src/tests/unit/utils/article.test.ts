import type { SiteMedia } from "@services/payload/words.ts";

import { decorateLink, processArticleBlocks, stripTags } from "@utils/article";
import { slugifyHeading } from "payload-app/lexical-html";
import { describe, expect, it, vi } from "vitest";

vi.mock("astro:env/server", () => ({ PAYLOAD_SERVER_URL: "https://cms.example:3001" }));

const image = {
  alt: '<a href="https://amzn.to/3xyz123" rel="sponsored">Bild</a>',
  descriptionHtml: null,
  id: 1,
  url: "https://cms.example/bild.png",
} satisfies SiteMedia;

const html = (blocks: ReturnType<typeof processArticleBlocks>["parts"]) =>
  blocks.map((p) => (typeof p.block === "string" ? p.block : "[img]")).join("");

describe("slugifyHeading", () => {
  it("transliterates German umlauts and drops punctuation", () => {
    expect(slugifyHeading("Französisch: das Erbe der Hugenotten")).toBe(
      "franzoesisch-das-erbe-der-hugenotten",
    );
    expect(slugifyHeading("Straße & Größe")).toBe("strasse-groesse");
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
      "<h2>Quellen</h2>",
      "<ol><li>[1] Eins</li><li>[3] Drei</li></ol>",
    ]);
    expect(parts[0]?.notes).toEqual([3, 1]);
    expect(parts[1]?.notes).toEqual([]);
    expect(parts[0]?.block).toContain('<sup><a href="#q3" aria-label="Quelle 3">3</a></sup>');
    expect(parts[0]?.block).not.toContain("<sup><sup>");
  });

  it("collects the slugs of the word links once, in order", () => {
    const { wordSlugs } = processArticleBlocks([
      '<p><a href="/wort/bulette" data-word="bulette">Bulette</a> <a href="/wort/kiez" data-word="kiez">Kiez</a></p>',
      '<p><a href="/wort/bulette" data-word="bulette">nochmal</a> <a href="/magazin/x">kein Wort</a></p>',
    ]);
    expect(wordSlugs).toEqual(["bulette", "kiez"]);
  });

  it("keeps images as image parts", () => {
    expect(processArticleBlocks([image]).parts).toEqual([{ block: image, notes: [] }]);
  });

  describe("affiliate links (SPEC F)", () => {
    it("are counted in the body and in the sources; the source name drops the label", () => {
      const link = (text: string) => decorateLink(`<a href="https://amzn.to/2">${text}</a>`, true);
      expect(processArticleBlocks([`<p>${link("Buch")}</p>`]).hasAffiliateLinks).toBe(true);
      const { hasAffiliateLinks, sources } = processArticleBlocks([
        "<h2>Quellen</h2>",
        `<ul><li>${link("Wörterbuch")}</li></ul>`,
      ]);
      expect(hasAffiliateLinks).toBe(true);
      expect(sources[0]).toMatchObject({ name: "Wörterbuch", sponsored: true });
    });

    it("are off without a sponsored link, even to amazon", () => {
      const { hasAffiliateLinks } = processArticleBlocks([
        '<p><a href="https://www.amazon.de/dp/1">hier</a></p>',
        image,
      ]);
      expect(hasAffiliateLinks).toBe(false);
    });
  });

  it("does not change the cached blocks it is given", () => {
    const blocks = ['<p><a href="#quelle-1">[1]</a></p>'];
    processArticleBlocks(blocks);
    expect(blocks).toEqual(['<p><a href="#quelle-1">[1]</a></p>']);
  });
});

describe("processArticleBlocks review fixes", () => {
  const quellen = (...items: string[]) => [
    "<h2>Quellen:</h2>",
    `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`,
  ];

  it("takes the stored [n] as the number, not the position, and matches „Quellen:“", () => {
    const { sources } = processArticleBlocks(
      quellen("Abgerufen im Juli", "[2] Quelle Zwei", "[3] Quelle Drei"),
    );
    expect(sources.map((s) => s.n)).toEqual([1, 2, 3]);
    const shifted = processArticleBlocks(quellen("[2] Quelle Zwei", "[5] Quelle Fünf"));
    expect(shifted.sources.map((s) => s.n)).toEqual([2, 5]);
  });

  it("decodes &amp; in the margin note href so query strings survive", () => {
    const { sources } = processArticleBlocks(
      quellen('<a href="https://shop.example/x?a=1&amp;b=2">Shop</a>'),
    );
    expect(sources[0]?.href).toBe("https://shop.example/x?a=1&b=2");
  });

  it("keeps closing quotes and escaped quotes out of linked URLs, but a Wikipedia parenthesis in", () => {
    const { sources } = processArticleBlocks(
      quellen(
        "„Titel“ https://x.example/a“",
        "&quot;https://y.example/b&quot;",
        "https://de.wikipedia.example/wiki/Wort_(Begriff).",
      ),
    );
    expect(sources.map((s) => s.href)).toEqual([
      "https://x.example/a",
      "https://y.example/b",
      "https://de.wikipedia.example/wiki/Wort_(Begriff)",
    ]);
  });

  it("turns a footnote without a source into a plain number and warns", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { parts } = processArticleBlocks([
      '<p>Satz<a href="#quelle-1">[1]</a> und<a href="#quelle-7">[7]</a></p>',
      ...quellen("[1] Quelle Eins"),
    ]);
    expect(parts[0]?.notes).toEqual([1]);
    expect(parts[0]?.block).toContain('<sup><a href="#q1"');
    expect(parts[0]?.block).toContain("<sup>7</sup>");
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("7"));
    warn.mockRestore();
  });

  it("decodes the entities of a heading for the contents (Astro escapes the text again)", () => {
    expect(processArticleBlocks(["<h2>„Berlinisch&quot; &amp; mehr</h2>"]).toc[0]?.text).toBe(
      '„Berlinisch" & mehr',
    );
  });

  it("does not give a heading an id the page already uses", () => {
    expect(processArticleBlocks(["<h2>Wörter</h2>"]).toc[0]?.id).toBe("woerter-2");
    // lexicalToHtml already sets an id: it is replaced, so duplicates and page ids stay unique.
    const { parts, toc } = processArticleBlocks([
      '<h2 id="woerter">Wörter</h2>',
      '<h2 id="woerter">Wörter</h2>',
    ]);
    expect(toc.map((t) => t.id)).toEqual(["woerter-2", "woerter-3"]);
    expect(parts[0]?.block).toBe('<h2 id="woerter-2">Wörter</h2>');
  });

  it("decodes percent-encoded and capitalised word slugs", () => {
    expect(decorateLink('<a href="/wort/Gr%C3%BCn">x</a>', false)).toBe(
      '<a href="/wort/grün" data-word="grün">x</a>',
    );
  });

  it("leaves a word link with a malformed escape alone", () => {
    const link = '<a href="/wort/kaputt%E0">x</a>';
    expect(decorateLink(link, false)).toBe(link);
  });

  it("leaves a word link alone when its decoded slug would carry markup", () => {
    const link = '<a href="/wort/x%22onmouseover%3D%22y">x</a>';
    expect(decorateLink(link, false)).toBe(link);
  });
});

describe("decorateLink (link converter, SPEC F)", () => {
  it("gives an affiliate link rel, new tab, the notice reference, the external symbol and the Anzeige label", () => {
    expect(
      decorateLink(
        '<a href="https://amzn.to/1" rel="sponsored noopener noreferrer" target="_blank">Buch</a>',
        true,
      ),
    ).toMatch(
      /^<a href="https:\/\/amzn.to\/1" rel="sponsored nofollow" target="_blank" aria-describedby="anzeige">Buch<svg class="external" aria-hidden="true"[^]*<\/svg><\/a><span class="ad-tag">Anzeige<\/span>$/,
    );
  });

  it("marks word page links, also absolute and CMS-absolute ones, but not a sponsored one", () => {
    expect(decorateLink('<a href="https://berliner-schnauze.wtf/wort/kiez/">Kiez</a>', false)).toBe(
      '<a href="/wort/kiez" data-word="kiez">Kiez</a>',
    );
    expect(decorateLink('<a href="https://cms.example:3001/wort/abjang">a</a>', false)).toBe(
      '<a href="/wort/abjang" data-word="abjang">a</a>',
    );
    expect(decorateLink('<a href="/magazin/x">x</a>', false)).toBe('<a href="/magazin/x">x</a>');
    expect(decorateLink('<a href="/wort/kiez">Kiez</a>', true)).not.toContain("data-word");
  });
});

describe("processArticleBlocks edge cases", () => {
  it("drops a closing parenthesis that the URL did not open, skips empty and image blocks in Quellen", () => {
    const { parts, sources } = processArticleBlocks([
      "<h2>Quellen</h2>",
      "<p>Erste (siehe https://x.example/a)</p>",
      "<p> </p>",
      image,
    ]);
    expect(sources.map((s) => s.href)).toEqual(["https://x.example/a"]);
    expect(parts).toEqual([]);
  });

  it("keeps images when footnotes without a source are cleaned up", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { parts } = processArticleBlocks([
      image,
      '<p>A<a href="#quelle-9">[9]</a></p>',
      "<p>B</p>",
    ]);
    expect(parts.map((p) => (typeof p.block === "string" ? p.block : "[img]"))).toEqual([
      "[img]",
      "<p>A<sup>9</sup></p>",
      "<p>B</p>",
    ]);
    warn.mockRestore();
  });
});
