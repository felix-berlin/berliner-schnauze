import { beforeEach, describe, expect, it, vi } from "vitest";

const { getPayload, findGlobal } = vi.hoisted(() => ({ findGlobal: vi.fn(), getPayload: vi.fn() }));
vi.mock("payload-app", () => ({ config: Promise.resolve({}), getPayload }));
vi.mock("astro:env/server", () => ({ PAYLOAD_SERVER_URL: "https://cms.example" }));

beforeEach(() => {
  vi.resetModules();
  findGlobal.mockReset();
  getPayload.mockReset().mockResolvedValue({ findGlobal });
});

const load = () => import("@services/payload/site.ts");

describe("fetchMenu", () => {
  const nav = {
    footer1: [{ link: "/impressum", title: "Impressum" }],
    footer2: null,
    main: [
      { description: "Alle Wörter", link: "/wort", rel: "noopener", title: "Wörterbuch" },
      { description: null, link: "/magazin", rel: null, title: "Magazin" },
      { link: "/leer", title: "" },
      { link: "", title: "Ohne Link" },
    ],
  };

  it.each([
    [
      "main",
      [
        { description: "Alle Wörter", link: "/wort", rel: "noopener", title: "Wörterbuch" },
        { link: "/magazin", title: "Magazin" },
      ],
    ],
    ["footer1", [{ link: "/impressum", title: "Impressum" }]],
    ["footer2", []],
  ])("maps the %s menu of the navigation global", async (name, expected) => {
    findGlobal.mockResolvedValue(nav);
    const { fetchMenu } = await load();
    expect(await fetchMenu(name as "main")).toEqual(expected);
  });

  it("reads the global once and rejects without caching when the database fails", async () => {
    findGlobal.mockRejectedValueOnce(new Error("db down")).mockResolvedValue(nav);
    const { fetchMenu } = await load();
    await expect(fetchMenu("main")).rejects.toThrow("db down");
    await fetchMenu("main");
    await fetchMenu("footer1");
    expect(findGlobal).toHaveBeenCalledTimes(2);
    expect(findGlobal).toHaveBeenCalledWith(expect.objectContaining({ slug: "navigation" }));
  });
});

describe("fetchFundingData", () => {
  it("keeps subtitle and primary of a platform and drops empty ones", async () => {
    findGlobal.mockResolvedValue({
      platforms: [
        { link: "https://ko-fi.com/x", name: "Ko-fi", primary: true, subtitle: " Kaffee " },
        { link: "https://paypal.me/x", name: "PayPal", primary: false, subtitle: "" },
      ],
    });
    const { fetchFundingData } = await load();
    expect((await fetchFundingData()).platforms).toEqual([
      { link: "https://ko-fi.com/x", name: "Ko-fi", primary: true, subtitle: "Kaffee" },
      { link: "https://paypal.me/x", name: "PayPal" },
    ]);
  });

  it("passes platforms and wallets through without the row ids", async () => {
    findGlobal.mockResolvedValue({
      donationHighlights: ["Keene Werbung"],
      platforms: [{ id: "a", link: "https://ko-fi.com/x", name: "Ko-fi" }],
      wallets: [{ address: "0xA", chains: ["Ethereum", "Base"], id: "b" }],
    });
    const { fetchFundingData } = await load();
    expect(await fetchFundingData()).toEqual({
      platforms: [{ link: "https://ko-fi.com/x", name: "Ko-fi" }],
      wallets: [{ address: "0xA", chains: ["Ethereum", "Base"] }],
    });
  });

  it("returns empty arrays when the global is empty", async () => {
    findGlobal.mockResolvedValue({ platforms: null, wallets: null });
    const { fetchFundingData } = await load();
    expect(await fetchFundingData()).toEqual({ platforms: [], wallets: [] });
  });
});

describe("fetchSocialMenu", () => {
  it("maps rows to link/title and sets rel=me only where checked", async () => {
    findGlobal.mockResolvedValue({
      socialMedia: [
        { label: "Mastodon", profile: "https://m.social/@x", relMe: true },
        { label: "GitHub", profile: "https://github.com/x", relMe: false },
      ],
    });
    const { fetchSocialMenu } = await load();
    expect(await fetchSocialMenu()).toEqual([
      { link: "https://m.social/@x", rel: "me", title: "Mastodon" },
      { link: "https://github.com/x", title: "GitHub" },
    ]);
  });
});

describe("fetchAnkiContent", () => {
  const values = { liteWords: "600", missingWords: "5.334", price: "5,99 €", totalWords: "5.934" };

  it("fills the placeholders in texts, features and faqs", async () => {
    findGlobal.mockResolvedValue({
      faqs: [{ answer: "{liteWords} sind drin.", question: "Brauch ich Anki?" }],
      fullFeatures: [{ text: "Alle {totalWords} Wörter" }],
      image: { height: 1000, url: "/api/media/file/kasten.webp", width: 1200 },
      liteFeatures: [{ text: "{liteWords} Wörter" }],
      title: "Aus dem CMS",
    });
    const { fetchAnkiContent } = await load();
    const content = await fetchAnkiContent(values);
    expect(content.faqs).toEqual([{ a: "600 sind drin.", q: "Brauch ich Anki?" }]);
    expect(content.fullFeatures).toEqual(["Alle 5.934 Wörter"]);
    expect(content.liteFeatures).toEqual(["600 Wörter"]);
    expect(content.image).toEqual({
      height: 1000,
      url: "https://cms.example/api/media/file/kasten.webp",
      width: 1200,
    });
    expect(content.texts.title).toBe("Aus dem CMS");
    expect(content.texts.heroNote).toBe(
      "Die Lite hat 600 Wörter, die Full alle 5.934 für einmalig 5,99 €.",
    );
    expect(content.texts.upgradeText).toContain("5.334 Wörter, die noch fehlen");
  });

  it("shows the SPEC defaults for empty fields", async () => {
    findGlobal.mockResolvedValue({ audiences: [], faqs: null, title: "  " });
    const { fetchAnkiContent } = await load();
    const content = await fetchAnkiContent(values);
    expect(content.texts.title).toBe("Berlinerisch lernen, Karte für Karte");
    expect(content.audiences).toHaveLength(3);
    expect(content.faqs).toHaveLength(7);
    expect(content.liteFeatures[0]).toBe("600 Wörter, quer durch alle Buchstaben");
    expect(content.image).toBeUndefined();
  });

  it("uses the texts without price when Polar gives none", async () => {
    findGlobal.mockResolvedValue({ plansHeading: "Ab {price}" });
    const { fetchAnkiContent } = await load();
    const { texts } = await fetchAnkiContent({ ...values, price: undefined });
    expect(texts.heroNote).toBe("Die Lite hat 600 Wörter, die Full alle 5.934.");
    expect(texts.seoDescription).toContain("alle 5.934 Wörter kaufen.");
    expect(texts.calloutText.startsWith("5.934 Wörter Berliner Schnauze. ")).toBe(true);
    // No twin for this field: the default replaces the editor's text.
    expect(texts.plansHeading).not.toContain("Ab ");
    expect(texts.plansHeading).not.toBe("");
    expect(JSON.stringify(texts)).not.toContain("undefined");
  });

  it("drops features and faqs that name the price when Polar gives none", async () => {
    findGlobal.mockResolvedValue({
      faqs: [
        { answer: "Einmalig {price}.", question: "Wat kost dit?" },
        { answer: "Ja.", question: "Geht dit?" },
      ],
      fullFeatures: [{ text: "Für {price}" }, { text: "Alles" }],
      image: { url: "/api/media/file/ohne-masse.svg" },
    });
    const { fetchAnkiContent } = await load();
    const content = await fetchAnkiContent({ ...values, price: undefined });
    expect(content.faqs).toEqual([{ a: "Ja.", q: "Geht dit?" }]);
    expect(content.fullFeatures).toEqual(["Alles"]);
    expect(content.image).toBeUndefined();
  });
});

describe("fetchAffiliateData", () => {
  it("returns books and disclaimers", async () => {
    findGlobal.mockResolvedValue({
      books: [
        {
          badge: "Tipp",
          badgeModifier: "orange",
          description: "d",
          href: "https://x.example/b",
          imageAlt: "Cover",
          imageUrl: "https://x.example/b.jpg",
          title: "Buch",
        },
      ],
      disclaimers: [{ plattform: "Amazon", text: "Affiliate" }],
    });
    const { fetchAffiliateData } = await load();
    const data = await fetchAffiliateData();
    expect(data.books).toHaveLength(1);
    expect(data.books[0]).toMatchObject({ badgeModifier: "orange", title: "Buch" });
    expect(data.disclaimers).toEqual([{ plattform: "Amazon", text: "Affiliate" }]);
  });

  it("falls back to empty lists", async () => {
    findGlobal.mockResolvedValue({});
    const { fetchAffiliateData } = await load();
    expect(await fetchAffiliateData()).toEqual({ books: [], disclaimers: [] });
  });
});

describe("fetchSupportContent", () => {
  it("reads the global with its images populated", async () => {
    findGlobal.mockResolvedValue({ title: "Aus dem CMS" });
    const { fetchSupportContent } = await import("@services/payload/supportPage.ts");
    expect((await fetchSupportContent()).texts.title).toBe("Aus dem CMS");
    expect(findGlobal).toHaveBeenCalledWith({ depth: 1, slug: "support-page" });
  });
});
