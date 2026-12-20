import { beforeEach, describe, expect, it, vi } from "vitest";

const { find, fetchAllWords, fetchAffiliateData, trending } = vi.hoisted(() => ({
  fetchAffiliateData: vi.fn(),
  fetchAllWords: vi.fn(),
  find: vi.fn(),
  trending: vi.fn(),
}));
vi.mock("@services/payload.ts", () => ({
  getPayloadClient: () => Promise.resolve({ find }),
  siteRead: () => ({}),
}));
vi.mock("@services/payload/words.ts", () => ({ fetchAllWords }));
vi.mock("@services/payload/site.ts", () => ({ fetchAffiliateData }));
vi.mock("payload-app/word-stats", () => ({ trending }));
vi.mock("@utils/reportError.ts", () => ({ reportError: vi.fn() }));
vi.mock("@services/cache.ts", () => ({ ttl: (_ms: number, load: () => unknown) => load }));

import { fetchThemaPage, fetchThemenOverview } from "@services/payload/themen.ts";

const thema = (id: number, name: string, slug: string, extra = {}) => ({
  description: null,
  id,
  meta: null,
  name,
  slug,
  typischerSatz: null,
  ...extra,
});
const ref = (id: number, name: string, slug: string) => ({ id, name, slug });
const SCHIMPF = ref(1, "Schimpfwörter & Beleidigungen", "schimpf");
const KOERPER = ref(2, "Körper", "koerper");
const KLEIN = ref(3, "Klein", "klein");

const word = (id: number, berlinerisch: string, themen: unknown[], example?: string) => ({
  berlinerisch,
  examples: example ? [{ example }] : [],
  id,
  slug: berlinerisch.toLowerCase(),
  themen,
  translations: [{ translation: `Bedeutung ${id}` }, { translation: null }],
});

// 30 words in Schimpf; 6 of them also in Körper (a pill), 2 in Klein (related only).
const words = Array.from({ length: 30 }, (_, i) =>
  word(
    i + 1,
    `Wort${String(i + 1).padStart(2, "0")}`,
    [SCHIMPF, ...(i < 6 ? [KOERPER] : []), ...(i >= 28 ? [KLEIN] : [])],
    i % 2 ? "Beispielsatz" : undefined,
  ),
);

beforeEach(() => {
  vi.clearAllMocks();
  find.mockResolvedValue({
    docs: [
      thema(1, SCHIMPF.name, "schimpf", { h1: "Berliner Schimpfwörter & Beleidigungen" }),
      thema(2, KOERPER.name, "koerper"),
      thema(3, KLEIN.name, "klein", { h1: "  " }),
      thema(4, "Leer", "leer"),
    ],
  });
  fetchAllWords.mockResolvedValue(words);
  // Word 30 is the most viewed, then 29 …
  trending.mockResolvedValue(words.map((w) => ({ views: w.id, word: w.id })));
  fetchAffiliateData.mockResolvedValue({
    books: [
      { alleThemen: true, href: "https://www.amazon.de/dp/1", title: "Allgemein" },
      {
        badge: "Wörterbuch",
        href: "https://www.amazon.de/dp/2",
        imageUrl: "https://m.media-amazon.com/images/I/x._SL500_.jpg",
        themen: [1],
        title: "Schimpfbuch",
      },
    ],
    disclaimers: [
      { plattform: "Amazon", text: "Als Amazon-Partner verdiene ich an qualifizierten Verkäufen." },
    ],
  });
});

describe("fetchThemaPage", () => {
  it("is undefined for an unknown slug and a Thema without words (404)", async () => {
    expect(await fetchThemaPage("gibts-nicht")).toBeUndefined();
    expect(await fetchThemaPage("leer")).toBeUndefined();
  });

  it("builds the page: H1 from the field, letters, Einstieg by views, pills, related, books", async () => {
    const page = (await fetchThemaPage("schimpf"))!;
    expect(page.title).toBe("Berliner Schimpfwörter & Beleidigungen");
    expect(page.total).toBe(30);
    expect(page.robots).toBeUndefined();
    expect(page.groups.map((g) => g.letter)).toEqual(["W"]);
    expect(page.groups[0]!.entries[0]).toMatchObject({
      auch: ["koerper"],
      meanings: ["Bedeutung 1"],
      word: "Wort01",
    });
    // only words with an example (even ids), most viewed first, at most 8
    expect(page.einstieg.map((e) => e.id)).toEqual([30, 28, 26, 24, 22, 20, 18, 16]);
    expect(page.pills).toEqual([{ count: 6, name: "Körper", slug: "koerper" }]);
    expect(page.related).toEqual([
      { count: 6, examples: ["Wort06", "Wort05", "Wort04"], name: "Körper", slug: "koerper" },
      { count: 2, examples: ["Wort30", "Wort29"], name: "Klein", slug: "klein" },
    ]);
    expect(page.books.map((b) => b.title)).toEqual(["Schimpfbuch", "Allgemein"]);
    expect(page.books[0]).toMatchObject({
      badge: "Wörterbuch",
      cover: "https://m.media-amazon.com/images/I/x.jpg",
      url: "https://www.amazon.de/dp/2",
    });
    expect(page.disclosures).toEqual([
      "Als Amazon-Partner verdiene ich an qualifizierten Verkäufen.",
    ]);
  });

  it("falls back to the name for an empty H1 and is noindex below 20 words", async () => {
    const page = (await fetchThemaPage("klein"))!;
    expect(page.title).toBe("Klein");
    expect(page.robots).toBe("noindex, follow");
    expect(page.einstieg).toEqual([]); // below 4 words with an example
  });

  it("keeps a CMS noindex and nofollow", async () => {
    find.mockResolvedValue({
      docs: [
        thema(1, SCHIMPF.name, "schimpf", { meta: { noindex: true } }),
        thema(3, KLEIN.name, "klein", { meta: { nofollow: true } }),
      ],
    });
    expect((await fetchThemaPage("schimpf"))!.robots).toBe("noindex, follow");
    expect((await fetchThemaPage("klein"))!.robots).toBe("noindex, nofollow");
  });

  it("drops a cover that is no web URL instead of breaking the page", async () => {
    fetchAffiliateData.mockResolvedValue({
      books: [
        { alleThemen: true, href: "https://www.amazon.de/dp/1", imageUrl: "cover.jpg", title: "A" },
      ],
      disclaimers: [],
    });
    const [book] = (await fetchThemaPage("schimpf"))!.books;
    expect(book).toEqual({ title: "A", url: "https://www.amazon.de/dp/1" });
  });

  it("still renders when views and books are unavailable", async () => {
    trending.mockRejectedValue(new Error("stats down"));
    fetchAffiliateData.mockRejectedValue(new Error("global down"));
    const page = (await fetchThemaPage("schimpf"))!;
    expect(page.books).toEqual([]);
    expect(page.einstieg.map((e) => e.word)).toEqual([
      "Wort02",
      "Wort04",
      "Wort06",
      "Wort08",
      "Wort10",
      "Wort12",
      "Wort14",
      "Wort16",
    ]);
  });
});

describe("fetchThemenOverview", () => {
  it("lists Themen with words, each with three example words", async () => {
    expect(await fetchThemenOverview()).toEqual([
      { count: 2, examples: ["Wort30", "Wort29"], name: "Klein", slug: "klein" },
      { count: 6, examples: ["Wort06", "Wort05", "Wort04"], name: "Körper", slug: "koerper" },
      {
        count: 30,
        examples: ["Wort30", "Wort28", "Wort26"],
        name: "Schimpfwörter & Beleidigungen",
        slug: "schimpf",
      },
    ]);
  });
});
