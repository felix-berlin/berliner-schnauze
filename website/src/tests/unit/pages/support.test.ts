import { toSupportContent } from "@services/payload/supportPage.ts";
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
vi.mock("@services/payload.ts", () => ({
  getPayloadClient: vi.fn(),
  mediaFileUrl: (name: string) => `https://cms.example/${name}`,
  sizedImage: (media?: { height?: number; url?: string; width?: number } | null) =>
    media?.url && media.width && media.height
      ? { height: media.height, url: media.url, width: media.width }
      : undefined,
}));
vi.mock("astro:assets", () => ({
  getImage: async ({ src }: { src: string }) => ({
    attributes: { height: 10, width: 8 },
    src,
    srcSet: { attribute: src },
  }),
}));

const { fetchFundingData, fetchSupportContent, getWakapiStats } = vi.hoisted(() => ({
  fetchFundingData: vi.fn(),
  fetchSupportContent: vi.fn(),
  getWakapiStats: vi.fn(),
}));
vi.mock("@services/payload/site.ts", () => ({ fetchFundingData, global: () => vi.fn() }));
vi.mock("@services/wakapiStats.ts", () => ({ getWakapiStats }));
vi.mock("@services/payload/supportPage.ts", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  fetchSupportContent,
}));

const platforms = [
  { link: "https://paypal.me/x", name: "PayPal" },
  { link: "https://ko-fi.com/x", name: "Ko-fi" },
  { link: "https://neu.example/x", name: "Neuer Dienst" },
];
const wallets = [{ address: "bc1qtest", chains: ["Bitcoin"] }];
const costs = [{ amount: 20, label: "Server" }];
const picture = { height: 500, url: "https://cms.example/a.png", width: 400 };

let render: Awaited<ReturnType<typeof createAstroRender>>;

beforeAll(async () => {
  const { default: Page } = await import("@/pages/unterstuetzen.astro");
  render = await createAstroRender(Page);
}, 30_000);

beforeEach(() => {
  fetchFundingData.mockResolvedValue({ platforms, wallets });
  fetchSupportContent.mockResolvedValue(
    toSupportContent({ costs, costsAsOf: "2026-12-01", imagePortrait: picture as never }),
  );
  getWakapiStats.mockResolvedValue({ hours: 557, minutes: 0, since: "2022-10-28" });
});

const page = async (
  content: Parameters<typeof toSupportContent>[0] = { costs },
  funding: { platforms: unknown[]; wallets: unknown[] } = { platforms, wallets },
) => {
  fetchFundingData.mockResolvedValue(funding);
  fetchSupportContent.mockResolvedValue(toSupportContent(content));
  return render();
};

describe("unterstuetzen.astro", () => {
  it("serves the PayPal button with 4 € and names hours, start and costs", async () => {
    const html = await render();
    expect(html).toContain('href="https://paypal.me/x/4EUR"');
    expect(html).toContain("seit Oktober 2022");
    expect(html).toContain("Kosten seit dem Start am 22. Januar 2022");
    expect(html).toContain("Stand 12/2026");
    expect(html).not.toMatch(/Beispielzahlen|Monat Jahr|werbefrei|k(ei|ee)ne (Werbung|Tracker)/i);
  });

  it("projects the costs over the started months", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-22T12:00:00Z"));
    const html = await page();
    vi.useRealTimers();
    expect(html).toContain("1.200");
    expect(html).toContain("60 Monate");
  });

  it("serves the landscape image to narrow screens", async () => {
    const landscape = { height: 300, url: "https://cms.example/quer.png", width: 400 };
    const html = await page({
      imageLandscape: landscape as never,
      imagePortrait: picture as never,
    });
    expect(html).toMatch(
      /<source[^>]*media="\(max-width: 807px\)"[^>]*quer\.png|<source[^>]*quer\.png[^>]*media="\(max-width: 807px\)"/,
    );
    expect(html).toMatch(/<img[^>]*a\.png/);
  });

  it("drops the hours block and the time line without Wakapi hours", async () => {
    getWakapiStats.mockResolvedValue({ hours: 0, minutes: 0 });
    const html = await page();
    expect(html).not.toContain("Zeit am Code");
    expect(html).not.toContain("nicht berechnet");
    expect(html).toContain("Summe");
  });

  it("drops „seit“ without a start date", async () => {
    getWakapiStats.mockResolvedValue({ hours: 5, minutes: 0 });
    expect(await page()).toContain("Gemessen mit Wakapi, live.");
  });

  it("drops bon and cost figure without costs", async () => {
    const html = await page({ costs: [] });
    expect(html).not.toContain("Summe");
    expect(html).not.toContain("Kosten seit dem Start");
    expect(html).toContain("Zeit am Code");
  });

  it("drops the whole section without hours and costs", async () => {
    getWakapiStats.mockResolvedValue({ hours: 0, minutes: 0 });
    expect(await page({ costs: [] })).not.toContain("Was dahintersteckt");
  });

  it("keeps only the list without a PayPal entry", async () => {
    const html = await page({ costs }, { platforms: platforms.slice(1), wallets });
    expect(html).not.toContain("<fieldset");
    expect(html).not.toContain("js-pay");
    expect(html).toContain("Neuer Dienst");
  });

  it("makes a marked platform the big button, without amounts", async () => {
    const html = await page(
      { costs },
      { platforms: [platforms[0], { ...platforms[1], primary: true }], wallets },
    );
    expect(html).toContain("Mit Ko-fi geben");
    expect(html).not.toContain("<fieldset");
    expect(html).toContain('href="https://paypal.me/x"');
  });

  it("shows an unknown platform without a subtitle", async () => {
    const html = await page();
    expect(html).toMatch(/<strong[^>]*>Neuer Dienst<\/strong>\s*<\/span>/);
  });

  it("drops the crypto section and the jump link without addresses", async () => {
    const html = await page({ costs }, { platforms, wallets: [] });
    expect(html).not.toContain('href="#krypto"');
    expect(html).not.toContain('id="krypto"');
  });

  it("uses one column without an image", async () => {
    const html = await page();
    expect(html).toContain('data-variant="single"');
    expect(html).not.toContain("<picture");
  });
});
