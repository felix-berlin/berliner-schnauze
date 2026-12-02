// @vitest-environment node
import type { WordPageModel } from "@services/payload/wordPage.ts";

import { beforeAll, describe, expect, it } from "vitest";

import { createAstroRender } from "../../helpers";

// Invented data only.
const model = {
  facts: [],
  grammar: {},
  poll: { byAge: [], byRegion: [], matrix: [], shares: { kenn: 0, nie: 0, selbst: 0 }, total: 0 },
  related: [],
  rhymes: [],
  stories: { items: [], total: 0 },
  storyPrompt: "",
  syllables: ["Test", "wort"],
  updatedAt: "2026-01-01T00:00:00.000Z",
  word: {
    article: null,
    berlinerisch: "Testwort",
    berlinerischAudio: [{ audio: { url: "https://example.test/a.mp3" }, gender: "male" }],
    derived: { nlpTags: [] },
    examples: [],
    id: 42,
    images: [],
    slug: "testwort",
    themen: [],
    translations: [],
    wordTypes: [],
  },
  written: [],
} as unknown as WordPageModel;

describe("WordPage mobile bar", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;
  beforeAll(async () => {
    render = await createAstroRender((await import("@components/word/WordPage.astro")).default);
  }, 60_000);

  it("renders the bar with the poll anchor and the model's word id for the pulse", async () => {
    const html = await render({ model });
    expect(html).toContain("c-word-mobile-bar");
    expect(html).toContain('data-word-id="42"');
    expect(html).toContain('id="sagste"');
    expect(html).toContain('href="#sagste"');
  });

  it("mounts the poll in the sagste slot with the shared result only, no own vote", async () => {
    const html = await render({ model });
    const slot = html.slice(html.indexOf('id="sagste"'), html.indexOf('id="jeschichten"'));
    expect(slot).toContain("Sagste det noch?");
    expect(slot).toContain("Is dit Wort bei dir noch im Einsatz?");
    expect(slot).not.toContain("deine Stimme");
  });

  it("counts no plays for a draft preview", async () => {
    const html = await render({ draft: true, model });
    expect(html).toContain("c-word-mobile-bar");
    expect(html).not.toContain("data-word-id");
  });

  it("shows a draft neither the poll nor the Jeschichten nor their links", async () => {
    const html = await render({ draft: true, model });
    expect(html).not.toContain('id="sagste"');
    expect(html).not.toContain('id="jeschichten"');
    expect(html).not.toContain('href="#sagste"');
    expect(html).not.toContain("WordPoll");
    expect(html).not.toContain("WordStories");
    expect(await render({ model })).toContain('id="sagste"');
  });

  it("puts poll and Jeschichten on one community surface with its label, no bands (wortseite-v22 SPEC §2, §6)", async () => {
    const html = await render({ model });
    const community = html.slice(
      html.indexOf('class="community"'),
      html.indexOf('id="wissenswertes"'),
    );
    expect(community).toContain("Aus der Community");
    expect(community).toContain('id="sagste"');
    expect(community).toContain('id="jeschichten"');
    expect(html).not.toContain("Im Gebrauch");
    expect(html).not.toContain("Sprachliche Analyse");
    expect(html).not.toMatch(/<h3[^>]*>(Beispiele|Jeschichten|Wissenswertes)/);
    expect(html).toMatch(/<h2[^>]*>Jeschichten<\/h2>/);
    expect(await render({ draft: true, model })).not.toContain("Aus der Community");
  });

  it("mounts the actions at the page end with the canonical URL, the meaning and the update date", async () => {
    const html = await render({
      model: {
        ...model,
        word: { ...model.word, translations: [{ translation: "Prüfung" }] },
      } as WordPageModel,
    });
    const end = html.slice(html.indexOf('id="zahlen"'), html.indexOf('id="fehler"'));
    expect(end).toContain("WordActions");
    expect(end).toMatch(/&quot;url&quot;:\[0,&quot;https?:\/\/[^&]+\/wort\/testwort&quot;\]/);
    expect(end).toContain("&quot;meaning&quot;:[0,&quot;Prüfung&quot;]");
    expect(end).toContain("&quot;updatedAt&quot;:[0,&quot;2026-01-01T00:00:00.000Z&quot;]");
    expect(end).toContain("&quot;wordId&quot;:[0,42]");
    expect(await render({ draft: true, model })).not.toMatch(/&quot;wordId&quot;:\[0,\d/);
  });

  it("renders one Form und Klang section only with rows (SPEC §7)", async () => {
    const html = await render({ model });
    expect(html).not.toContain('id="analyse"'); // no diminutive, stress or rhymes in this model
    expect(html).not.toContain('id="grammatik"');
    expect(html).not.toContain('id="klang"');
    const full = await render({ model: { ...model, stress: "erste Silbe" } as WordPageModel });
    expect(full).toContain('id="analyse"');
    expect(full).toMatch(/<h2[^>]*>Form und Klang<\/h2>/);
    expect(full).toContain("Betonung");
  });

  it("ends with War ditt hilfreich? and the Steht in line of the topics (SPEC §8)", async () => {
    const html = await render({
      model: {
        ...model,
        word: {
          ...model.word,
          themen: [
            { name: "Thema Eins", slug: "thema-eins" },
            { name: "Thema Zwei", slug: "thema-zwei" },
          ],
        },
      } as WordPageModel,
    });
    const end = html.slice(html.indexOf('class="end"'), html.indexOf('id="fehler"'));
    expect(end).toContain("WordActions");
    expect(end).toContain("Steht in");
    expect(end).toContain('href="/themen/thema-eins"');
    expect(end).toMatch(/Thema Eins<\/a>, <a/);
    expect(await render({ model })).not.toContain("Steht in");
  });

  it("gives the sidebar the Wort-Ausweis and the gaps (SPEC §9)", async () => {
    const html = await render({ model });
    expect(html).toContain("WordToc");
    expect(html).toContain("Beispiel ergänzen");
    expect(html).not.toContain("Bild hinzufügen");
    expect(html).toContain("&quot;word&quot;:[0,&quot;Testwort&quot;]");
  });

  it("mounts the Jeschichten card with its count and the report form, and wires the triggers", async () => {
    const html = await render({
      model: {
        ...model,
        stories: { items: [], total: 4 },
        storyPrompt: "Wo haste „Testwort“ jehört?",
      },
    });
    expect(html).toContain("4 Jeschichten");
    expect(html).toContain("Wo haste");
    expect(html).toContain('data-form="example"');
    expect(html).toContain("data-report");
    expect(await render({ model })).toContain("Noch keene");
  });
});

describe("WordPage images", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;
  beforeAll(async () => {
    render = await createAstroRender((await import("@components/word/WordPage.astro")).default);
  }, 60_000);

  const withImages = {
    ...model,
    word: {
      ...model.word,
      images: [
        {
          alt: "Ein Bild",
          caption: "Credit: Erfunden",
          height: 600,
          id: 1,
          url: "/e2e/galerie.png",
          width: 800,
        },
        { alt: "Zwei", caption: null, height: 600, id: 2, url: "/e2e/galerie-2.png", width: 800 },
      ],
    },
  } as unknown as WordPageModel;

  it("puts one image into the head and mounts the lightbox", async () => {
    const html = await render({ model: withImages });
    const head = html.slice(html.indexOf("c-word-head"), html.indexOf('id="beispiele"'));
    expect(head).toContain('data-variant="images"');
    expect(head.match(/c-word-images/g)?.length).toBe(1);
    expect(head).toContain("Foto: ");
    expect(head).toContain("1 von 2");
    expect(html).toContain("Lightbox");
    expect(html).toContain('data-lightbox-index="0"');
  });

  it("renders no images block and no lightbox without images, the head stays single-column", async () => {
    const html = await render({ model: { ...model, word: { ...model.word, images: [] } } });
    expect(html).not.toContain("c-word-images");
    expect(html).not.toContain("Lightbox");
    expect(html).not.toContain('data-variant="images"');
  });
});
