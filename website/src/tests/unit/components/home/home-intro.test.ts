// @vitest-environment node
import { linkIntro } from "@utils/homeIntro.ts";
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";

import { createAstroRender } from "../../helpers";

const text = "Über {count} Wörter. Von Atze bis Zicke, mit Atze und Zickenkrieg.";
const textContent = (html: string) =>
  new JSDOM(html).window.document.body.textContent?.replace(/\s+/g, " ") ?? "";

describe("linkIntro", () => {
  it("replaces {count} with the German formatted number", () => {
    expect(linkIntro("Über {count} Wörter", 1734, new Map())).toBe("Über 1.734 Wörter");
  });

  it("links the first whole-word Atze and Zicke when they are linkable", () => {
    expect(
      linkIntro(
        text,
        1700,
        new Map([
          ["Atze", "atze"],
          ["Zicke", "zicke"],
        ]),
      ),
    ).toBe(
      'Über 1.700 Wörter. Von <a href="/wort/atze">Atze</a> bis <a href="/wort/zicke">Zicke</a>, mit Atze und Zickenkrieg.',
    );
  });

  it("links only the words in the linkable map", () => {
    expect(linkIntro(text, 1700, new Map([["Zicke", "zicke"]]))).toBe(
      'Über 1.700 Wörter. Von Atze bis <a href="/wort/zicke">Zicke</a>, mit Atze und Zickenkrieg.',
    );
  });

  it("does not link a word that only appears inside another word", () => {
    expect(linkIntro("Zickenkrieg", 1, new Map([["Zicke", "zicke"]]))).toBe("Zickenkrieg");
  });

  it("escapes HTML in the text and the slug", () => {
    expect(linkIntro('<b>"Atze"</b> & Co', 1, new Map([["Atze", 'a"b']]))).toBe(
      '&lt;b&gt;&quot;<a href="/wort/a&quot;b">Atze</a>&quot;&lt;/b&gt; &amp; Co',
    );
  });

  it("leaves the text intact when nothing links", () => {
    expect(linkIntro("Von Atze bis Zicke.", 1, new Map())).toBe("Von Atze bis Zicke.");
  });
});

describe("HomeIntro.astro and BrowseChips.astro", () => {
  let intro: (props: Record<string, unknown>) => Promise<string>;
  let chips: (props: Record<string, unknown>) => Promise<string>;

  beforeAll(async () => {
    intro = await createAstroRender((await import("@components/home/HomeIntro.astro")).default);
    chips = await createAstroRender((await import("@components/home/BrowseChips.astro")).default);
  }, 30_000);

  it("renders the one h1 and the linked intro sentence", async () => {
    const html = await intro({
      intro: "Über {count} Wörter, von Atze",
      linkable: new Map([["Atze", "atze"]]),
      wordCount: 1700,
    });
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('Über 1.700 Wörter, von <a href="/wort/atze">Atze</a>');
  });

  it("renders Probier mal as a text line with commas and oder", async () => {
    const html = await chips({
      browseLinks: [],
      tryWords: [
        { lemma: "Erstwort", slug: "erstwort" },
        { lemma: "Zweitwort", slug: "zweitwort" },
        { lemma: "Drittwort", slug: "drittwort" },
      ],
    });
    expect(textContent(html)).toContain("Probier mal Erstwort, Zweitwort oder Drittwort");
    expect(html).toContain('<a href="/wort/zweitwort">Zweitwort</a>');
    const one = await chips({
      browseLinks: [],
      tryWords: [{ lemma: "Erstwort", slug: "erstwort" }],
    });
    expect(textContent(one)).toContain("Probier mal Erstwort");
  });

  it("keeps the stöber chips, drops a random chip and drops an empty row", async () => {
    const html = await chips({
      browseLinks: [
        { href: "/wort?inhalt=audio", icon: "audio", label: "Mit Hörprobe" },
        { href: "/wort", icon: "random", label: "Zufallswort" },
      ],
      tryWords: [],
    });
    expect(html).toContain("Oder stöber mal:");
    expect(html).toMatch(/<a href="\/wort\?inhalt=audio">.*Mit Hörprobe\s*<\/a>/s);
    expect(html).not.toContain("Zufallswort");
    expect(html).not.toContain("Probier mal");
    const onlyRandom = await chips({
      browseLinks: [{ href: "/wort", icon: "random", label: "Zufallswort" }],
      tryWords: [],
    });
    expect(onlyRandom).not.toContain("c-home-browse");
    expect(await chips({ browseLinks: [], tryWords: [] })).not.toContain("c-home-browse");
  });

  it("renders Zufälliges Wort as its own row below the chips", async () => {
    const html = await chips({
      browseLinks: [{ href: "/wort?laenge=kurz", icon: "short", label: "Kurz" }],
      randomHref: "/wort/testwort",
      tryWords: [],
    });
    expect(html).toMatch(
      /<p class="random">\s*<a href="\/wort\/testwort"[^>]*>.*Zufälliges Wort\s*<\/a>/s,
    );
    expect(html.indexOf('class="random"')).toBeGreaterThan(html.indexOf('class="links"'));
  });
});
