// @vitest-environment node
import geometry from "@assets/berlin-bezirke-punkte.json";
import AgeDots from "@components/home/AgeDots.vue";
import BonTeaser from "@components/home/BonTeaser.vue";
import DotMap from "@components/home/DotMap.vue";
import FreshLists from "@components/home/FreshLists.vue";
import HomeSearch from "@components/home/HomeSearch.vue";
import ResultsBand from "@components/home/ResultsBand.vue";
import ToGoBar from "@components/home/ToGoBar.vue";
import HomePoll from "@components/HomePoll.vue";
import { toGeometry } from "@utils/dotMap.ts";
import { describe, expect, it } from "vitest";
import { type App, type Component, createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";

const ssr = (component: Component, props = {}, setup?: (app: App) => void) => {
  const app = createSSRApp(component, props);
  setup?.(app);
  return renderToString(app);
};
const ref = (n: number) => ({ berlinerisch: `Testwort ${n}`, slug: `testwort-${n}` });

describe("home islands on the server", () => {
  it("HomePoll renders the card and the tiles without touching browser globals", async () => {
    const html = await ssr(HomePoll, {
      lemma: "Quarkwolke",
      meaning: "ein erfundenes Wort",
      slug: "quarkwolke",
      total: 3,
      wordId: 7,
    });
    expect(html).toContain('href="/wort/quarkwolke"');
    expect(html).toContain('role="group"');
    expect(html).toContain("Sag ick selbst");
  });

  it("AgeDots renders the profile", async () => {
    const html = await ssr(AgeDots, {
      byGroup: { "30-49": 31, "50-69": 14, "70plus": 7, u30: 48 },
      variant: "growing",
    });
    expect(html).toContain('aria-label="unter 30: 48 %, 30–49: 31 %, 50–69: 14 %, 70+: 7 %"');
    expect(html.match(/data-state="on"/g)).toHaveLength(10);
  });

  it("BonTeaser renders the band and the trial card without touching browser globals", async () => {
    const html = await ssr(BonTeaser, {
      card: { isReal: false, word: "Schnurzelbart", wrongShare: 70 },
      roundsToday: 3,
      steps: [{ from: 0, mult: 1 }],
    });
    expect(html).toContain("Berliner oder nich?");
    expect(html).toContain("Schnurzelbart");
    expect(html).toContain('aria-keyshortcuts="ArrowRight"');
    expect(html).toContain('role="status"');
  });

  it("DotMap renders the 1091 dots as one path per district, no element per dot", async () => {
    const html = await ssr(DotMap, { districts: [], geometry: toGeometry(geometry) });
    expect(html.match(/<path/g)).toHaveLength(12);
    expect(html.match(/<use/g)).toHaveLength(24);
    expect(html.match(/h0/g)).toHaveLength(1091);
    expect(html.match(/tabindex="0"/g)).toHaveLength(12);
    expect(html).not.toContain("<circle");
    expect(html).toContain('aria-label="Pankow · noch zu wenig Stimmen"');
  });

  it("FreshLists renders both tab panels, the second one hidden", async () => {
    const html = await ssr(FreshLists, {
      newest: [],
      popular: [1, 2, 3].map((n) => ({ sayShare: 50, sayVotes: 10, views: n, word: ref(n) })),
      rising: [4, 5, 6].map((n) => ({ delta: n, word: ref(n) })),
    });
    expect(html.match(/role="tabpanel"/g)).toHaveLength(2);
    expect(html).toMatch(/role="tabpanel"[^>]*hidden/);
    expect(html).toContain("Testwort 6");
    expect(html).toContain('aria-selected="true"');
  });

  it("HomeSearch renders the plain GET form without touching browser globals", async () => {
    const html = await ssr(HomeSearch);
    expect(html).toContain('role="search"');
    expect(html).toContain('method="get"');
    expect(html).toContain('action="/wort"');
    expect(html).toContain('name="q"');
  });

  it("ResultsBand renders the map and the age panel, the second hidden", async () => {
    const html = await ssr(ResultsBand, {
      ageLists: {
        dying: [
          {
            byGroup: { "30-49": 8, "50-69": 22, "70plus": 67, u30: 3 },
            word: { berlinerisch: "Testwort", slug: "testwort" },
          },
        ],
        growing: [],
      },
      districts: [{ area: "mitte", name: "Mitte", typical: null, value: 58 }],
    });
    expect(html).toContain('data-theme="dark"');
    expect(html.match(/role="tabpanel"/g)).toHaveLength(2);
    expect(html).toMatch(/role="tabpanel"[^>]*hidden/);
    expect(html).toContain("Testwort");
    expect(html.match(/<path/g)).toHaveLength(12);
  });

  it("ToGoBar renders both halves without touching browser globals", async () => {
    // The site registers v-tooltip for every island (pages/_app.ts); InstallApp uses it.
    const html = await ssr(ToGoBar, {}, (app) => app.directive("tooltip", {}));
    expect(html).toContain("App installieren");
    expect(html).toContain("Deck laden");
  });
});
