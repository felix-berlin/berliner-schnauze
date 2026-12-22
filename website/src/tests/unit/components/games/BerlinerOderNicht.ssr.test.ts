// @vitest-environment node
import BerlinerOderNicht from "@components/games/BerlinerOderNicht.vue";
import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

describe("BerlinerOderNicht on the server", () => {
  it("renders the start, the trial card and the sections without touching browser globals", async () => {
    const app = createSSRApp({
      render: () =>
        h(
          BerlinerOderNicht,
          { probe: { isReal: false, word: "Schnurzelbart", wrongShare: 70 } },
          { default: () => h("h2", "So jeht’s") },
        ),
    });
    const html = await renderToString(app);
    expect(html).toContain("Berliner oder nich?");
    expect(html).toContain("Schnurzelbart");
    expect(html).toContain("So jeht’s");
    expect(html).toContain("<div data-slot>");
  });
});
