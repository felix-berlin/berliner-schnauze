// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createAstroRender } from "../helpers";

vi.mock("@layouts/Layout.astro", async () => {
  const { default: MockLayout } = await import("../helpers/MockLayout.astro");
  return { default: MockLayout };
});
vi.mock("@utils/helpers.ts", async (importOriginal) => {
  const original = await importOriginal<typeof import("@utils/helpers.ts")>();
  // The container has no `site`.
  return {
    ...original,
    breadcrumbJsonLd: (crumbs: { href: string; text: string }[]) =>
      original.breadcrumbJsonLd(crumbs, new URL("https://site.example")),
    canonicalUrl: (path: string) => `https://site.example${path}`,
  };
});
vi.mock("@utils/defaultOgImage", () => ({ defaultOgImage: async () => "https://og.example/x" }));
vi.mock("astro:assets", async () => ({
  Font: (await import("../helpers/MockLayout.astro")).default,
  getImage: async ({ src }: { src: string }) => ({
    attributes: { height: 10, width: 12 },
    src,
    srcSet: { attribute: src },
  }),
}));
vi.mock("@services/payload.ts", () => ({
  getPayloadClient: vi.fn(),
  mediaUrl: (media?: { url?: string }) => media?.url,
}));

const env = vi.hoisted(() => ({ checkout: "https://buy.example/full" as string | undefined }));
vi.mock("astro:env/client", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  get ANKI_DECK_FULL_CHECKOUT() {
    return env.checkout;
  },
  SITE_URL: "https://site.example",
}));

const mocks = vi.hoisted(() => ({
  fetchAllWords: vi.fn(),
  findGlobal: vi.fn(),
  lite: vi.fn(),
  price: vi.fn(),
  priceAmount: vi.fn(),
}));
vi.mock("@services/payload/words.ts", () => ({
  fetchAllWords: mocks.fetchAllWords,
  translationTexts: (w: { translations: string[] }) => w.translations,
}));
vi.mock("@services/polar.ts", () => ({
  getPolarFullDeckPrice: mocks.price,
  getPolarFullDeckPriceAmount: mocks.priceAmount,
}));
vi.mock("@services/githubRelease.ts", () => ({ getLiteDeckDownloadUrl: mocks.lite }));
vi.mock("@services/payload/site.ts", async () => {
  const { ANKI_TEXTS } = await import("payload-app/anki-page");
  return {
    fetchAnkiContent: async (values: object) => ({
      ...(await mocks.findGlobal(values)),
      texts: ANKI_TEXTS,
    }),
  };
});

const word = (title: string, example = `Ick sag ${title}.`) => ({
  article: "die",
  berlinerisch: title,
  derived: { wordGroup: title[0] },
  examples: example ? [{ example }] : [],
  translations: ["Ding"],
});
const content = {
  audiences: [{ text: "Ein Text.", who: "Zujezogene" }],
  faqs: [{ a: "Ja.", q: "Geht dit?" }],
  fullFeatures: ["Alles"],
  image: { height: 1000, url: "https://cms.example/kasten.png", width: 1200 },
  liteFeatures: ["Ein Teil"],
};

let render: Awaited<ReturnType<typeof createAstroRender>>;
beforeAll(async () => {
  const { default: Page } = await import("@/pages/anki.astro");
  render = await createAstroRender(Page);
}, 30_000);

beforeEach(() => {
  env.checkout = "https://buy.example/full";
  mocks.fetchAllWords.mockResolvedValue([word("Atze"), word("Bulette"), word("Stulle")]);
  mocks.findGlobal.mockResolvedValue(content);
  mocks.lite.mockResolvedValue("https://dl.example/lite.apkg");
  mocks.price.mockResolvedValue("5,99 €");
  mocks.priceAmount.mockResolvedValue(5.99);
});

const count = (html: string, needle: string) => html.split(needle).length - 1;

describe("anki.astro", () => {
  it("renders the sections with every Lite link, both buy buttons and the product markup", async () => {
    const html = await render();
    expect(count(html, "<h1")).toBe(1);
    expect(count(html, "data-lite")).toBe(4);
    expect(html).toContain("Click Buy Full|pricing");
    expect(html).toContain("Click Buy Full|farewell");
    expect(html).not.toContain("Click Buy Full|hero");
    expect(html).toContain('"@type":"Product"');
    expect(html).toContain('"price":"5.99"');
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(html).toContain("Übungskarte zum Ausprobieren");
    expect(html).toContain("kasten.png");
    expect(html).toContain("Lite mit 3 Karten, Full mit 3 Karten");
  });

  it("makes buying the main action without a Lite link", async () => {
    mocks.lite.mockResolvedValue("");
    const html = await render();
    expect(html).not.toContain("data-lite");
    expect(html).toContain("Click Buy Full|hero");
    expect(html).toContain("Download derzeit nicht verfügbar.");
    expect(html).toContain("Lade das Deck über den Link aus deiner Kauf-Mail.");
  });

  it("says „Kommt bald.“ without a checkout link", async () => {
    env.checkout = undefined;
    const html = await render();
    expect(html).not.toContain("Click Buy Full");
    expect(html).toContain("Kommt bald.");
  });

  it("keeps only the jump link in the head without both links", async () => {
    env.checkout = undefined;
    mocks.lite.mockResolvedValue("");
    const html = await render();
    expect(html).toContain('href="#preise"');
    expect(html).not.toMatch(/data-track="(Download Lite|Click Buy Full)/);
  });

  it("drops price and product markup without a price", async () => {
    mocks.price.mockResolvedValue(undefined);
    mocks.priceAmount.mockResolvedValue(undefined);
    const html = await render();
    expect(html).toContain("Full-Deck kaufen");
    expect(html).not.toContain("Full-Deck kaufen,");
    expect(html).toContain("Einmal zahlen, kein Abo");
    expect(html).not.toContain('"@type":"Product"');
    expect(html).not.toContain("undefined");
  });

  it("shows one column without example words or image", async () => {
    mocks.fetchAllWords.mockResolvedValue([word("Atze", "")]);
    mocks.findGlobal.mockResolvedValue({ ...content, image: undefined });
    const html = await render();
    expect(html).not.toContain("Übungskarte zum Ausprobieren");
    expect(html).not.toContain("<figure");
    expect(count(html, 'data-variant="single"')).toBe(2);
  });

  it("computes the Lite as a tenth per letter, rounded up, over publishable words", async () => {
    mocks.fetchAllWords.mockResolvedValue([
      // 11 under A (mixed case) -> 2, 1 under B -> 1, one without translation -> not in the deck.
      ...Array.from({ length: 11 }, (_, i) => ({
        ...word(`Atze${i}`),
        derived: { wordGroup: i % 2 ? "a" : "A " },
      })),
      word("Bulette"),
      { ...word("Ohne"), translations: [] },
    ]);
    await render();
    expect(mocks.findGlobal).toHaveBeenLastCalledWith({
      liteWords: "3",
      missingWords: "9",
      price: "5,99 €",
      totalWords: "12",
    });
  });

  it("links the bracketed words of the CMS texts", async () => {
    const html = await render();
    for (const [href, label] of [
      ["/unterstuetzen", "Unterstützen-Seite"],
      ["/wort", "Berliner Wörterbuch"],
      ["/themen", "Themen"],
      ["/games/berliner-oder-nicht", "Berliner oder nich?"],
    ]) {
      expect(html).toMatch(new RegExp(`href="${href}"[^>]*>${label!.replace("?", "\\?")}</a>`));
      expect(html).not.toContain(`[${label}]`);
    }
  });

  it("fits the card count to the fitting words and skips long ones", async () => {
    mocks.fetchAllWords.mockResolvedValue([
      word("Atze"),
      word("Ein-Wort-mit-weit-mehr-als-24-Zeichen"),
    ]);
    const html = await render();
    expect(html).toMatch(/Noch\s*<b[^>]*>1<\/b>/);
  });
});
