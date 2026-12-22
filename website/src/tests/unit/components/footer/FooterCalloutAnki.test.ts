// @vitest-environment node
import FooterCalloutAnki from "@components/footer/FooterCalloutAnki.astro";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { createAstroRender } from "../../helpers/astro";

vi.mock("@styles/components/_footer-callout.scss", () => ({}));

let render: Awaited<ReturnType<typeof createAstroRender>>;
beforeAll(async () => {
  render = await createAstroRender(FooterCalloutAnki);
}, 30_000);

const props = {
  checkoutUrl: "https://example.test/buy",
  liteUrl: "https://example.test/lite.apkg",
  price: "5,99 €",
  text: "Lead aus dem CMS.",
};

describe("FooterCalloutAnki", () => {
  it("shows heading, lead, the buy button with price and the Lite link", async () => {
    const html = await render(props);
    expect(html).toContain("Na los, ab uff die Karten.");
    expect(html).toContain("Lead aus dem CMS.");
    expect(html).toContain('href="https://example.test/buy"');
    expect(html).toContain("Full-Deck kaufen, 5,99 €");
    expect(html).toContain("(öffnet neue Seite)");
    expect(html).toContain('data-track="Click Buy Full|farewell"');
    expect(html).toContain('data-track="Download Lite|farewell"');
    expect(html).toContain("data-lite");
  });

  it("leaves out button, link and price when they are missing", async () => {
    const html = await render({ text: "Nur Text." });
    expect(html).not.toContain("<a ");
    const noPrice = await render({ ...props, price: undefined });
    expect(noPrice).toContain("Full-Deck kaufen<");
  });

  it("labels the section by its heading", async () => {
    const html = await render(props);
    const id = /aria-labelledby="([^"]+)"/.exec(html)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain(`id="${id}"`);
  });
});
