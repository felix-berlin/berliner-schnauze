// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createAstroRender } from "../helpers";

vi.mock("@layouts/Layout.astro", async () => {
  const { default: MockLayout } = await import("../helpers/MockLayout.astro");
  return { default: MockLayout };
});
vi.mock("astro:assets", async () => ({
  Font: (await import("../helpers/MockLayout.astro")).default,
}));

const env = vi.hoisted(() => ({ portal: undefined as string | undefined }));
vi.mock("astro:env/client", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  get ANKI_DECK_PORTAL_URL() {
    return env.portal;
  },
}));

const priceAmount = vi.hoisted(() => vi.fn());
vi.mock("@services/polar.ts", () => ({ getPolarFullDeckPriceAmount: priceAmount }));

let render: Awaited<ReturnType<typeof createAstroRender>>;
beforeAll(async () => {
  const { default: Page } = await import("@/pages/anki/danke.astro");
  render = await createAstroRender(Page);
}, 30_000);

beforeEach(() => {
  env.portal = "https://polar.sh/example/portal";
  priceAmount.mockResolvedValue(5.99);
});

const text = (html: string) => html.replace(/\s+/g, " ");

describe("anki/danke.astro", () => {
  it("shows one heading, the three steps and the note once, with the price on the tracked element", async () => {
    const html = await render();
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.match(/<h3/g)).toHaveLength(3);
    expect(html.match(/Heb die Mail auf\./g)).toHaveLength(1);
    expect(html).toMatch(/class="c-anki-thanks"[^>]*data-price="5.99"/);
    expect(html).not.toContain("download");
    expect(html).not.toContain("primary");
  });

  it("links the Polar portal", async () => {
    const html = text(await render());
    expect(html).toContain('href="https://polar.sh/example/portal"');
    expect(html).toContain("direkt bei Polar ab, mit der Mail-Adresse vom Kauf.");
  });

  it("drops the portal link and its half sentence without an address", async () => {
    env.portal = undefined;
    const html = text(await render());
    expect(html).not.toContain("Deck bei Polar abrufen");
    expect(html).toContain("<p>Nichts da? Schau im Spam-Ordner nach.</p>");
  });

  it("leaves out data-price when Polar gives none", async () => {
    priceAmount.mockResolvedValue(undefined);
    expect(await render()).not.toContain("data-price");
  });
});
