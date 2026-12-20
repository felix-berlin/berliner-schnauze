// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";

import { createAstroRender } from "../../helpers";

// SPEC B5 „Zum Weiterlesen“: affiliate cards labelled „Anzeige“, the note with the platform line.
describe("ThemaBooks.astro", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;

  beforeAll(async () => {
    render = await createAstroRender((await import("@components/themen/ThemaBooks.astro")).default);
  }, 30_000);

  it("renders each book as a sponsored link with the label, badge, text and a placeholder cover", async () => {
    const html = await render({
      books: [
        {
          badge: "Wörterbuch",
          description: "5000 Stichwörter",
          title: "Langenscheidt Lilliput Berlinerisch",
          url: "https://www.amazon.de/dp/1",
        },
      ],
      disclosures: ["Als Amazon-Partner verdiene ich an qualifizierten Verkäufen."],
    });
    expect(html).toContain('<h2 class="struct h2" id="weiterlesen">Zum Weiterlesen</h2>');
    expect(html).toContain('rel="sponsored nofollow noopener"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('href="https://www.amazon.de/dp/1"');
    expect(html).toContain('data-book-title="Langenscheidt Lilliput Berlinerisch"');
    expect(html).toContain('<span class="ad-tag">Anzeige</span>');
    expect(html).toContain("<span>Wörterbuch</span>");
    expect(html).toContain("<span>5000 Stichwörter</span>");
    expect(html).toContain('class="cover placeholder"');
    expect(html.replace(/\s+/g, " ")).toContain(
      "Links mit dem Hinweis „Anzeige“ sind Affiliate-Links. Kaufst du darüber, bekomme ich eine kleine Provision. Für dich bleibt der Preis gleich. Als Amazon-Partner verdiene ich an qualifizierten Verkäufen.",
    );
  });
});
