// @vitest-environment node
import type { Story } from "@lib/story.ts";
import type { WordPageModel } from "@services/payload/wordPage.ts";

import { beforeAll, describe, expect, it } from "vitest";

import { createAstroRender } from "../../helpers";

// Invented data only.
const story: Story = {
  anders: 0,
  bezirk: "pankow",
  createdAt: "2026-01-01T00:00:00.000Z",
  id: "s1",
  jenau: 2,
  name: "Testkind",
  replies: [],
  text: "Meine Tante hat jeden Sonntag Testwörter jeholt.",
};

const model = (over: Partial<WordPageModel> = {}) =>
  ({
    grammar: {},
    related: [],
    rhymes: [],
    stories: { items: [], total: 0 },
    syllables: ["Test", "wort"],
    word: {
      article: "die",
      berlinerisch: "Testwort",
      berlinerischAudio: [],
      derived: { nlpTags: [] },
      slug: "testwort",
      themen: [{ id: 1, name: "Testthema", slug: "testthema" }],
      translations: [{ translation: "Prüfung" }],
      wordTypes: [{ id: 1, name: "Substantiv" }],
    },
    ...over,
  }) as unknown as WordPageModel;

describe("WordOTon.astro", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;
  beforeAll(async () => {
    const { default: WordOTon } = await import("@components/word/WordOTon.astro");
    render = await createAstroRender(WordOTon);
  }, 30_000);

  it("renders nothing without a featured story", async () => {
    expect((await render({ more: 0, story: null })).trim()).toBe("");
  });

  it("shows quote, label and author with the district", async () => {
    const html = await render({ more: 0, story });
    expect(html).toContain("Meine Tante hat jeden Sonntag Testwörter jeholt.");
    expect(html).toContain("O-Ton");
    expect(html).toContain("Testkind · aus Pankow");
  });

  it("has no link to further stories when there are none", async () => {
    expect(await render({ more: 0, story })).not.toContain("weitere");
  });

  it("links to #jeschichten with the number of further stories", async () => {
    const html = await render({ more: 2, story });
    expect(html).toContain('href="#jeschichten"');
    expect(html).toMatch(/2 weitere Jeschichten\s*<span[^>]*>→<\/span>|2 weitere Jeschichten →/);
  });
});

describe("WordHead.astro", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;
  beforeAll(async () => {
    const { default: WordHead } = await import("@components/word/WordHead.astro");
    render = await createAstroRender(WordHead);
  }, 30_000);

  it("shows no alternatives list without alternative words", async () => {
    expect(await render({ model: model() })).not.toContain("<dl");
    expect(await render({ model: model({ alternatives: [] }) })).not.toContain("<dl");
  });

  it("shows one line per kind in the fixed order, links only words with an entry", async () => {
    const html = await render({
      model: model({
        alternatives: [
          {
            kind: "spelling",
            words: [{ label: "Testwart", url: "/wort/testwart" }, { label: "Testwurt" }],
          },
          { kind: "short", words: [{ label: "Test" }] },
          { kind: "family", words: [{ label: "Testerei" }] },
          { kind: null, words: [{ label: "Alt" }] },
        ],
      }),
    });
    const dl = html.slice(html.indexOf("<dl"), html.indexOf("</dl>"));
    expect([...dl.matchAll(/<dt>([^<]*)<\/dt>/g)].map((m) => m[1])).toEqual([
      "Auch geschrieben",
      "Kurzform",
      "Wortfamilie",
      "Auch:",
    ]);
    expect(dl).toContain('<a href="/wort/testwart">Testwart</a>, Testwurt');
    expect(dl).not.toContain('href="/wort/testwurt"');
    // directly after the grammar line, before the meanings
    expect(html.indexOf("</p>", html.indexOf('class="meta"'))).toBeLessThan(html.indexOf("<dl"));
    expect(html.indexOf("<dl")).toBeLessThan(html.indexOf('class="meanings"'));
  });

  it("renders no O-Ton without a featured story", async () => {
    expect(await render({ model: model() })).not.toContain("O-Ton");
  });

  it("derives the link text from the story total (3 stories: 2 more)", async () => {
    const html = await render({
      model: model({ featured: story, stories: { items: [story], total: 3 } }),
    });
    expect(html).toContain("2 weitere Jeschichten");
  });

  it("shows one Augenbraue: the word of the day wins over the trend, as text without pill or tooltip", async () => {
    const html = await render({
      model: model({ trend: { rank: 7, views7: 5 }, wotd: { date: "2026-11-22" } }),
    });
    expect(html).toMatch(
      /<p class="eyebrow" data-variant="wotd">\s*<a href="\/#wort-des-tages">Wort des Tages<\/a>\s*<span class="detail">heute<\/span>/,
    );
    expect(html).not.toContain("Gerade beliebt");
    expect(html).not.toContain("tooltip");
  });

  it("shows the trend rank in the Augenbraue without a word of the day", async () => {
    const html = await render({ model: model({ trend: { rank: 7, views7: 5 } }) });
    expect(html).toMatch(
      /<a href="\/wort">Gerade beliebt<\/a>\s*<span class="detail">Platz 7<\/span>/,
    );
  });

  it("numbers the meanings: translations[0] as the big Kurztext, further ones as plain entries", async () => {
    const html = await render({
      model: model({
        word: {
          ...model().word,
          berolinismus: true,
          ipa: "tɛstvɔʁt",
          translations: [{ translation: "Prüfung" }, { translation: "Probe" }],
        } as never,
      }),
    });
    expect(html).toMatch(
      /<ol class="meanings">.*?<li><span class="short">Prüfung<\/span><\/li><li>.*?Probe.*?<\/li>.*?<\/ol>/,
    );
    expect(html).toContain("[tɛstvɔʁt]");
    expect(html).not.toContain("Bedeutung");
  });

  it("writes the grammar line as text parts, the separators come from CSS", async () => {
    const html = await render({
      model: model({
        grammar: { plural: "Testwörter" },
        word: { ...model().word, berolinismus: true } as never,
      }),
    });
    expect(html).toMatch(
      /<span class="part">Substantiv, feminin<\/span>\s*<span class="part"><span class="label">Plural <\/span>Testwörter<\/span>\s*<span class="part">Berolinismus<\/span>/,
    );
    expect(html).not.toMatch(/class="grammar"[^]*·/);
  });

  it("drops themes, same-meaning words and the action row from the head (wortseite-v22 SPEC §4)", async () => {
    const html = await render({
      model: model({
        related: [{ label: "Eins", relation: "gleich", url: "/wort/eins" }],
        updatedAt: "2026-01-05T10:00:00.000Z",
      }),
    });
    expect(html).not.toContain("Testthema");
    expect(html).not.toContain("Gleiche Bedeutung");
    expect(html).not.toContain("WordActions");
  });

  it("leaves out meanings, eyebrow, grammar and IPA of a word without them", async () => {
    const html = await render({
      model: model({
        word: { ...model().word, article: null, translations: [], wordTypes: [] } as never,
      }),
    });
    expect(html).not.toContain('class="meanings"');
    expect(html).not.toContain('class="eyebrow"');
    expect(html).not.toContain('class="grammar"');
    expect(html).not.toContain("ipa");
  });

  it("shows the word as h1 with its article and the outline IPA as decoration only", async () => {
    const html = await render({
      model: model({ word: { ...model().word, ipa: "tɛst" } as never }),
    });
    expect(html).toMatch(/<h1[^>]*>[\s\S]*Testwort/);
    expect(html).toContain(", die");
    expect(html).toMatch(
      /<div class="deco" aria-hidden="true"><p class="ipa-bg">\[tɛst\]<\/p><\/div>/,
    );
  });
});
