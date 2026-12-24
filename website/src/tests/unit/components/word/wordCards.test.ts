// @vitest-environment node
import type { WordPageModel } from "@services/payload/wordPage.ts";

import { beforeAll, describe, expect, it } from "vitest";

import { createAstroRender } from "../../helpers";

// Invented data only.
const model = (over: Partial<WordPageModel> = {}) =>
  ({
    facts: [],
    grammar: {},
    related: [],
    rhymes: [],
    stories: { items: [], total: 0 },
    syllables: ["Test", "wort"],
    word: { berlinerisch: "Testwort", examples: [], slug: "testwort" },
    written: [],
    ...over,
  }) as unknown as WordPageModel;

describe("v18 word cards", () => {
  let examples: (props: Record<string, unknown>) => Promise<string>;
  let facts: (props: Record<string, unknown>) => Promise<string>;
  let network: (props: Record<string, unknown>) => Promise<string>;

  beforeAll(async () => {
    examples = await createAstroRender(
      (await import("@components/word/WordExamplesCard.astro")).default,
    );
    facts = await createAstroRender((await import("@components/word/WordFactsCard.astro")).default);
    network = await createAstroRender(
      (await import("@components/word/WordNetworkCard.astro")).default,
    );
  }, 30_000);

  it("mounts the form, the own-list point and collapsed triggers when the card knows the slug", async () => {
    const html = await examples({ examples: [], slug: "testwort", word: "Testwort" });
    expect(html).toContain('data-own="example"');
    expect(html).toContain('data-word="testwort"');
    expect(html).toContain('data-form="example"');
    expect(html).toContain('aria-expanded="false"');
    expect(await examples({ examples: [], word: "Testwort" })).not.toContain("data-own=");
  });

  it("gives the voice buttons the word id, so a play counts for the word; a draft has none", async () => {
    const card = {
      examples: [
        { example: "Kiek ma.", exampleAudio: [{ audio: { url: "/a.mp3" }, gender: "male" }] },
      ],
      word: "Testwort",
    };
    expect(await examples({ ...card, wordId: 7 })).toContain("&quot;wordId&quot;:[0,7]");
    expect(await examples(card)).not.toContain("&quot;wordId&quot;:[0,7]");
  });

  it("renders the gap text and the call to action of an empty card verbatim", async () => {
    const e = await examples({ examples: [], word: "Testwort" });
    expect(e).toContain(
      "Noch keen Beispiel für „Testwort“. Kennste ’n Satz, in dem dit Wort vorkommt?",
    );
    expect(e).toContain("Beispiel ergänzen");
    expect(e).toContain('data-contribute="example"');
    const f = await facts({ facts: [], word: "Testwort" });
    expect(f).toContain(
      "Noch nüscht Wissenswertes zu „Testwort“. Weeßte wat über Herkunft, Geschichte oder haste ’ne Anekdote?",
    );
    expect(f).toContain("Wissenswertes ergänzen");
    expect(f).toContain('data-contribute="fact"');
    const n = await network({ model: model() });
    expect(n).toContain(
      "Noch keen Wort mit „Testwort“ verknüpft. Kennste eens mit gleicher Bedeutung, ’n Gegenteil oder ’ne Redewendung?",
    );
    expect(n).toContain("Wort verknüpfen");
    expect(n).toContain('data-contribute="related"');
  });

  it("renders the neighbours even when there are no related words", async () => {
    const html = await network({
      model: model({
        after: { label: "Nachwort", url: "/wort/nachwort" },
        before: { label: "Vorwort", url: "/wort/vorwort" },
      }),
    });
    expect(html).toContain('href="/wort/vorwort"');
    expect(html).toContain('href="/wort/nachwort"');
    expect(html).toContain("Noch keen Wort mit");
  });

  it("credits a contributed example like a fact and shows nothing for an uncredited one", async () => {
    const html = await examples({
      examples: [
        {
          contributorName: "Betty",
          contributorSuggestion: 5,
          example: "Satz A.",
          exampleAudio: [],
        },
        { contributorSuggestion: 6, example: "Satz B.", exampleAudio: [] },
        { example: "Satz C.", exampleAudio: [] },
      ],
      word: "Testwort",
    });
    expect(html).toContain("Beitrag von Betty");
    expect(html).toContain("Beitrag aus der Community");
    expect(html.match(/Beitrag (von|aus)/g)).toHaveLength(2);
  });

  it("renders Einsprechen as aria-disabled with a hidden description until the tooltip attaches", async () => {
    const html = await examples({
      examples: [{ example: "Satz.", exampleAudio: [] }],
      word: "Testwort",
    });
    expect(html).toMatch(/<button[^>]* data-record[ >]/); // the hook recordTooltips selects, not a styling class
    expect(html).toMatch(
      /<button[^>]*aria-disabled="true"[^>]*data-tip-lead="Kommt bald\."[^>]*data-tip="Einsprechen is noch in Arbeit\."[^>]*aria-describedby="einsprechen-tip-0"/,
    );
    expect(html).toMatch(
      /id="einsprechen-tip-0"[^>]*>Kommt bald\. Einsprechen is noch in Arbeit\./,
    );
  });

  it("draws the related words as lines, links only entries with a page and caps a line at eight", async () => {
    const rel = (label: string, relation: string, url?: string) => ({
      label,
      relation,
      ...(url && { url }),
    });
    const html = await network({
      model: model({
        related: [
          rel("Eins", "gleich", "/wort/eins"),
          rel("Zwei", "gleich", "/wort/zwei"),
          rel("Drei", "gegenteil", "/wort/drei"),
          rel("NurText", "redewendung"),
        ],
      }),
    });
    expect(html).toContain('aria-label="Gleiche Bedeutung, 2 Wörter"');
    expect(html).toContain('aria-label="Gegenteil, 1 Wort"');
    expect(html).toContain('aria-label="In Redewendung, 1 Wort"');
    expect(html).toContain('href="/wort/eins"');
    expect(html).toMatch(/<span class="name">NurText<\/span>/);
    expect(html).not.toContain('href="undefined"');
    expect(html).not.toContain("<svg");
  });

  it("shows contributor credits and similar spellings, with and without a link", async () => {
    const html = await network({
      model: model({
        related: [
          { label: "Eins", note: "Notiz", relation: "gleich", url: "/wort/eins" },
          {
            contributor: { name: "Testkind", suggestionId: "1" },
            label: "Zwei",
            relation: "gleich",
          },
          {
            contributor: { suggestionId: "2" },
            label: "Drei",
            note: "Nur so",
            relation: "gegenteil",
          },
          { label: "Vier", relation: "verwandt" },
          { label: "Fuenf", note: "Rest", relation: "redewendung", url: "/wort/fuenf" },
          { label: "Sechs", relation: "redewendung" },
        ],
        written: [
          { label: "Testwart", url: "/wort/testwart" },
          { label: "Testwurt", url: "/wort/testwurt" },
        ],
      }),
    });
    expect(html).toContain("vorjeschlagen von Testkind");
    expect(html).toContain("vorjeschlagen von aus der Community");
    expect(html).toContain("Ähnlich jeschrieben");
    expect(html).toContain("Testwart, Testwurt");
  });

  it("shows the book block only with a book and the source of a fact", async () => {
    const withBook = await facts({
      book: {
        cover: "https://example.test/c.jpg",
        disclosure: "CMS-Hinweis zum Partnerlink.",
        title: "Testbuch",
        url: "https://example.test/b",
      },
      facts: [
        {
          html: "<p>Text</p>",
          kind: "herkunft",
          sources: [
            { text: "Testbuch, Autor" },
            { text: "Testlexikon", url: "https://example.test/lexikon" },
          ],
        },
      ],
      word: "Testwort",
    });
    expect(withBook).toContain("Testbuch");
    const cover = withBook.match(/<img[^>]*class="cover"[^>]*>/)?.[0] ?? "";
    expect(cover).toContain('width="48"');
    expect(cover).toContain('height="64"');
    expect(cover).toContain('loading="lazy"');
    expect(withBook).toContain('rel="sponsored noopener noreferrer"');
    expect(withBook).toContain("data-book-link");
    expect(withBook).toContain("CMS-Hinweis zum Partnerlink.");
    expect(withBook).not.toContain("Amazon-Partner");
    expect(withBook).toContain("<p>Text</p>");
    expect(withBook).toContain("Quellen: Testbuch, Autor; ");
    // A link source is an external link without nofollow (the editors approved it), always noopener noreferrer.
    const link = withBook.match(/<a[^>]*href="https:\/\/example\.test\/lexikon"[^>]*>/)?.[0] ?? "";
    expect(link).toContain('rel="noopener noreferrer"');
    expect(link).toContain('target="_blank"');
    expect(link).not.toContain("nofollow");
    const without = await facts({
      facts: [{ html: "<p>Text</p>", kind: "herkunft", sources: [] }],
      word: "Testwort",
    });
    expect(without).not.toContain("Zum Weiterlesen");
    expect(without).not.toContain("Quelle");
    const hostile = await facts({
      book: { title: "Testbuch", url: "javascript:alert(1)" },
      word: "Testwort",
    });
    expect(hostile).not.toContain("javascript:");
  });
});

describe("WordFactsCard sources of the word", () => {
  it("shows the word's own sources as text and links, and drops the gap invitation", async () => {
    const render = await createAstroRender(
      (await import("@components/word/WordFactsCard.astro")).default,
    );
    const html = await render({
      facts: [],
      sources: [{ text: "Testbuch" }, { url: "https://example.test/seite" }],
      word: "Testwort",
    });
    expect(html).toContain("Quellen zum Wort: Testbuch; ");
    // A link without text shows its host.
    expect(html).toMatch(/<a[^>]*href="https:\/\/example\.test\/seite"[^>]*>example\.test<\/a>/);
    expect(html).not.toContain("Noch nüscht Wissenswertes");
  });
});

describe("AnalysisRows.astro", () => {
  it("joins compound parts with a plus and links only the part with a page", async () => {
    const { default: AnalysisRows } = await import("@components/word/AnalysisRows.astro");
    const render = await createAstroRender(AnalysisRows);
    const html = await render({
      rows: [
        {
          label: "Zusammengesetzt aus",
          parts: [{ text: "Einheit" }, { text: "Wippe", url: "/wort/wippe" }],
        },
      ],
    });
    expect(html).toContain("Zusammengesetzt aus");
    expect(html).toMatch(
      /Einheit\s*<span class="plus" aria-hidden="true">\+<\/span>\s*<a[^>]*href="\/wort\/wippe"[^>]*>Wippe<\/a>/,
    );
    expect(html).not.toContain('href="undefined"');
  });
});
