// @vitest-environment node
import type { SitePost } from "@services/payload/posts.ts";
import type { SiteMedia } from "@services/payload/words.ts";

import { processArticleBlocks } from "@utils/article.ts";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { createAstroRender } from "../../helpers";

vi.mock("astro:env/server", () => ({ PAYLOAD_SERVER_URL: "https://cms.example:3001" }));
vi.mock("astro:env/client", () => ({ SITE_URL: "https://berliner-schnauze.wtf" }));

// Invented posts and words: no production content in tests.
const media: SiteMedia = {
  alt: "Eine gezeichnete Testlaterne",
  caption: "Testlaterne. Illustration: Berliner Schnauze",
  descriptionHtml: null,
  height: 908,
  id: 1,
  mimeType: "image/png",
  url: "https://cms.example/api/media/file/laterne.png",
  width: 1731,
};
const post = (n: number, extra: Partial<SitePost> = {}): SitePost => ({
  blocks: ["<p>Text</p>"],
  contentModifiedAt: null,
  excerpt: `Vorspann ${n}`,
  featuredImage: null,
  id: n,
  meta: undefined,
  publishedAt: "2026-07-15T08:00:00.000Z",
  readingTime: 7,
  slug: `beitrag-${n}`,
  teaserIpa: null,
  teaserZitat: null,
  title: `Testbeitrag ${n}`,
  ...extra,
});
const words = Array.from({ length: 6 }, (_, i) => ({
  slug: `testwort-${i}`,
  translation: `Bedeutung ${i}`,
  word: `Testwort${i}`,
}));
const item = (n: number) => ({ keyword: `Schlagwort${n}`, post: post(n), words });

describe("MagazinPlate.astro (SPEC C)", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;
  beforeAll(async () => {
    render = await createAstroRender(
      (await import("@components/magazin/MagazinPlate.astro")).default,
    );
  }, 30_000);

  it("shows only the keyword without an image, no extra text", async () => {
    const html = await render({ keyword: "Kiez", width: 220 });
    expect(html).toMatch(
      /<div class="plate" data-keyword(="")?>\s*<span class="keyword"[^>]*>Kiez<\/span>\s*<\/div>/,
    );
    expect(html).not.toContain("<img");
    expect(html).not.toContain("ohne Bild");
  });

  it("shows the image and no keyword with an image", async () => {
    const html = await render({ alt: "Laterne", keyword: "Kiez", media, width: 900 });
    expect(html).toContain("<img");
    expect(html).toContain('alt="Laterne"');
    expect(html).not.toContain("Kiez");
  });

  it("passes the caller's sizes instead of fixed 1x/2x densities", async () => {
    const sizes = "(min-width: 808px) 220px, 104px";
    const html = await render({ keyword: "Kiez", media, sizes, width: 220 });
    // The w-descriptors themselves come from the Imagor service, which this container does not run.
    expect(/<img[^>]*>/.exec(html)?.[0]).toContain(`sizes="${sizes}"`);
    expect(html).not.toMatch(/\s2x[,"]/);
  });

  it("as a list link is out of the tab order, hidden and decorative", async () => {
    const html = await render({ href: "/magazin/x", keyword: "Kiez", media, width: 220 });
    expect(html).toContain('tabindex="-1"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toMatch(/<img[^>]*\salt(=""|\s)/);
  });
});

describe("MagazinOverview.astro (SPEC D states)", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;
  beforeAll(async () => {
    render = await createAstroRender(
      (await import("@components/magazin/MagazinOverview.astro")).default,
    );
  }, 30_000);

  it("no posts: the empty note with its links, no lead", async () => {
    const html = await render({ items: [], randomHref: "/wort/testwort-1" });
    expect(html).toContain("<b>Noch nix im Magazin.</b> Der erste Beitrag is in Arbeit.");
    expect(html).toContain('href="/wort/testwort-1"');
    expect(html).toContain("Zum Wort-Index");
    expect(html).not.toContain("Wörter im Beitrag");
  });

  it("one post: the lead and the „Bald jibt’s mehr.“ note, no list", async () => {
    const html = await render({ items: [item(1)], randomHref: "/wort" });
    expect(html).toContain("Testbeitrag 1");
    expect(html).toContain(
      "<b>Bald jibt’s mehr.</b> Neue Beiträge erscheinen hier, sobald sie jeprüft sind.",
    );
    expect(html).not.toContain("Ältere Beiträge");
  });

  it("many posts: lead with meta, 4 words and „n weitere“, then the older posts", async () => {
    const html = await render({ items: [item(1), item(2), item(3)], randomHref: "/wort" });
    expect(html).toMatch(/15\. Juli 2026<\/time>,\s+7 Minuten/);
    expect(html).not.toContain("·");
    expect(html).toContain("Testwort3");
    expect(html).not.toContain(">Testwort4<");
    expect(html).toMatch(/href="\/magazin\/beitrag-1#woerter"[^>]*>\s*2 weitere/);
    expect(html).toContain("Ältere Beiträge");
    expect(html).toContain("Testbeitrag 3");
    expect(html).not.toContain("Bald jibt");
    expect(html).toContain("Jeschichte, Herkunft und Kuriositäten der Berliner Schnauze");
  });
});

describe("MagazinArticle.astro (SPEC E/F)", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;
  beforeAll(async () => {
    render = await createAstroRender(
      (await import("@components/magazin/MagazinArticle.astro")).default,
    );
  }, 30_000);

  const props = (blocks: string[]) => ({
    article: processArticleBlocks(blocks),
    keyword: "Testwort0",
    next: [{ keyword: "X", post: post(2) }],
    post: post(1, { featuredImage: media }),
    words,
  });

  it("shows the affiliate notice only when the post has an affiliate link", async () => {
    const without = await render(props(["<p>Kein Link</p>"]));
    expect(without).not.toContain('id="anzeige"');

    const withLink = await render(
      props(['<p><a href="https://amzn.to/1" rel="sponsored">Buch</a></p>']),
    );
    expect(withLink).toContain('id="anzeige"');
    expect(withLink).toContain("Links mit diesem Hinweis sind Affiliate-Links.");
  });

  it("puts the margin note of a footnote next to its block and the sources in order at the end", async () => {
    const html = await render(
      props([
        "<h2>Erster Abschnitt</h2>",
        '<p>Satz<a href="#quelle-1">[1]</a></p>',
        "<h2>Quellen</h2>",
        '<ol><li>Quelle eins <a href="https://example.org">example.org</a></li><li>Zwei</li><li>Drei</li><li>Vier</li></ol>',
      ]),
    );
    expect(html).toMatch(/Satz<sup>[\s\S]*?<\/p>\s*<aside class="note">\s*<p>\s*<b>1<\/b>/);
    expect(html).toContain('<li id="q1">');
    expect(html).toMatch(/<li hidden="until-found" id="q4">/);
    expect(html).toContain("Alle 4 Quellen zeigen");
    expect(html).toContain("1 Abschnitt");
    expect(html).toContain("7 Minuten, 4 Quellen");
    // The mobile scroll spy (utils/magazinArticle.ts) finds its links through this hook.
    const mobile = new JSDOM(html).window.document.querySelector(".js-magazin-toc-mobile")!;
    expect(mobile.querySelector("details [data-toc]")).not.toBeNull();
  });

  it("renders images in the text, margin notes with and without a link, and the affiliate label", async () => {
    const affiliate =
      '<a href="https://amzn.to/2" rel="sponsored nofollow" target="_blank">Testbuch</a>';
    const article = processArticleBlocks([
      "<h2>Eins</h2>",
      "<h2>Zwei</h2>",
      '<p>Satz<a href="#quelle-1">[1]</a><a href="#quelle-2">[2]</a></p>',
      media,
      "<h2>Quellen</h2>",
      `<ol><li>${affiliate}</li><li>Nur ein Name</li></ol>`,
    ]);
    const html = await render({
      ...props([]),
      article,
      post: post(1, { title: ": nur Doppelpunkt" }),
      words: [words[0]],
    });
    expect(html).toMatch(
      /<aside class="note">[\s\S]*rel="sponsored nofollow" target="_blank"[^>]*>\s*Testbuch\s*<\/a>\s*<span class="ad-tag">Anzeige<\/span>/,
    );
    expect(html).toMatch(/<b>2<\/b>\s*Nur ein Name/);
    expect(html).toContain('class="inline-figure"');
    expect(html).toContain("2 Abschnitte");
    expect(html).toContain("1 Wort, alle mit eigenem Eintrag");
    expect(html).toContain(": nur Doppelpunkt");
  });

  it("orders the end: words, sources, actions, Weiterlesen", async () => {
    const html = await render(props(["<p>T</p>", "<h2>Quellen</h2>", "<ol><li>Q</li></ol>"]));
    const at = (s: string) => html.indexOf(s);
    expect(at('id="woerter"')).toBeGreaterThan(0);
    expect(at('id="woerter"')).toBeLessThan(at('id="q1"'));
    expect(at('id="q1"')).toBeLessThan(at("Zurück zum Magazin"));
    expect(at("Zurück zum Magazin")).toBeLessThan(at("Weiterlesen"));
    expect(html).toMatch(/6 Wörter, alle mit eigenem Eintrag im\s+Wörterbuch\./);
  });

  it("shows 9 words and folds the rest behind „Alle n Wörter zeigen“", async () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ slug: `w-${i}`, word: `Wort${i}` }));
    const html = await render({ ...props(["<p>T</p>"]), words: many });
    expect(html.match(/<li>\s*<div class="word">/g)).toHaveLength(9);
    expect(html.match(/<li hidden="until-found">/g)).toHaveLength(3);
    expect(html).toMatch(/aria-expanded="false"[^>]*>\s*Alle 12 Wörter zeigen/);
  });
});
