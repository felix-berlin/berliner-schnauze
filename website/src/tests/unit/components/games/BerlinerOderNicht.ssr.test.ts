// @vitest-environment node
import BerlinerOderNicht from "@components/games/BerlinerOderNicht.vue";
import { describe, expect, it, vi } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

// The start view renders none of these. Compiled for the server here, their never-run code would count
// as uncovered next to the tests that do run it.
vi.mock("@components/games/BonCard.vue", () => ({ default: {} }));
vi.mock("@components/games/BonFeedback.vue", () => ({ default: {} }));
vi.mock("@components/games/BonHUD.vue", () => ({ default: {} }));
vi.mock("@components/games/BonPlayerCode.vue", () => ({ default: {} }));
vi.mock("@components/games/BonResult.vue", () => ({ default: {} }));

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
