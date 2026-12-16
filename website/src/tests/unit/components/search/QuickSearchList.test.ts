import QuickSearchList from "@components/search/QuickSearchList.vue";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";

import { hit } from "./fixtures";

const voice = vi.hoisted(() => ({
  isVoicePlaying: vi.fn(() => false),
  n: 0,
  newVoiceKey: vi.fn(() => `k${++voice.n}`),
  toggleVoice: vi.fn(),
}));
vi.mock("@composables/useVoicePlayer.ts", () => voice);

type Model = InstanceType<typeof QuickSearchList>["$props"]["model"];

const withAudio = hit("Quarkwolke", 0, {
  article: "die",
  audio: "https://example.test/a.mp3",
  slug: "quarkwolke",
});
const model: Model = {
  active: -1,
  groups: [
    {
      label: "Zuletzt jesucht",
      options: [{ id: "q-hist-1", kind: "history", term: "aasen" }],
    },
    {
      label: "Gerade beliebt",
      note: "7 Tage",
      options: [
        { hit: withAudio, id: "q-pop-quarkwolke", kind: "word" },
        { hit: hit("Plinsentopf"), id: "q-pop-plinsentopf", kind: "word" },
      ],
    },
    {
      options: [
        { action: "all", id: "q-all", kind: "action", sub: "12 Treffer", title: "Alle anzeigen" },
        {
          action: "ki",
          id: "q-ki",
          kind: "action",
          phase: "running",
          progress: 0.5,
          sub: "",
          title: "KI",
        },
        {
          action: "ki",
          id: "q-ki2",
          kind: "action",
          phase: "running",
          progress: null,
          sub: "",
          title: "KI wartet",
        },
        { action: "suggest", id: "q-sug", kind: "action", sub: "", title: "Wort vorschlagen" },
      ],
    },
  ],
  ki: true,
  meinste: [],
  mode: "idle",
  options: [],
  q: "quark",
  total: 0,
};

const mountList = (props: Partial<InstanceType<typeof QuickSearchList>["$props"]> = {}) =>
  mount(QuickSearchList, {
    props: {
      activeId: "q-pop-plinsentopf",
      ctx: { trendRanks: new Map([["plinsentopf", 2]]), wotd: "quarkwolke" },
      id: "q",
      mobile: false,
      model,
      ...props,
    },
  });

afterEach(() => {
  voice.isVoicePlaying.mockReset().mockReturnValue(false);
  voice.toggleVoice.mockReset();
});

describe("QuickSearchList", () => {
  it("lays out history head, labelled groups and the unlabelled action group", () => {
    const w = mountList();
    expect(w.get('[role="listbox"]').attributes("aria-label")).toBe("Vorschläge");
    expect(w.findAll('[role="group"]').map((g) => g.attributes("aria-label"))).toEqual([
      "Zuletzt jesucht",
      "Gerade beliebt",
    ]);
    expect(w.find(".sep").exists()).toBe(true);
    expect(w.get(".note").text()).toBe("7 Tage");
    const sel = w
      .findAll('[role="option"]')
      .filter((o) => o.attributes("aria-selected") === "true");
    expect(sel.map((o) => o.attributes("id"))).toEqual(["q-pop-plinsentopf"]);
  });

  it("marks the query, the article, the word of the day and the trend badge", () => {
    const w = mountList();
    const quark = w.get("#q-pop-quarkwolke");
    expect(quark.get("mark").text()).toBe("Quark");
    expect(quark.get("small").text()).toBe(", die");
    expect(quark.find('[title="Wort des Tages"]').exists()).toBe(true);
    expect(quark.find('[title="Gerade beliebt"]').exists()).toBe(false);
    const plinse = w.get("#q-pop-plinsentopf");
    expect(plinse.find("small").exists()).toBe(false);
    expect(plinse.find('[title="Gerade beliebt"]').exists()).toBe(true);
  });

  it("history: pick, remove and clear stay apart", async () => {
    const w = mountList();
    await w.get(".remove").trigger("click");
    expect(w.emitted("remove")).toEqual([["aasen"]]);
    expect(w.emitted("pick")).toBeUndefined();
    await w.get(".clear").trigger("click");
    expect(w.emitted("clearHistory")).toHaveLength(1);
    await w.get("#q-hist-1").trigger("click");
    expect(w.emitted("pick")).toHaveLength(1);
  });

  it("the play tile plays without picking, and flips to stop while playing", async () => {
    const w = mountList();
    await w.get('[data-variant="play"]').trigger("click");
    expect(voice.toggleVoice).toHaveBeenCalledWith(
      expect.stringMatching(/^k\d+$/),
      "https://example.test/a.mp3",
      undefined,
      expect.any(String),
    );
    expect(w.emitted("pick")).toBeUndefined();
    // Words without audio keep an empty tile.
    expect(w.get("#q-pop-plinsentopf").find('[data-variant="empty"]').exists()).toBe(true);

    voice.isVoicePlaying.mockReturnValue(true);
    const playing = mountList();
    await vi.waitFor(() =>
      expect(
        playing.find('[data-variant="play"] [data-testid="icon-lucide-square"]').exists(),
      ).toBe(true),
    );
  });

  it("a running KI row shows progress, or the waiting bar without a value", () => {
    const w = mountList();
    expect(w.get("#q-ki .bar i").attributes("style")).toContain("50%");
    expect(w.get("#q-ki .bar").attributes("data-state")).toBeUndefined();
    expect(w.get("#q-ki2 .bar").attributes("data-state")).toBe("wait");
    expect(w.get("#q-ki .tile").attributes("data-variant")).toBe("ki");
    expect(w.get("#q-sug .tile").attributes("data-variant")).toBeUndefined();
  });

  it("mobile sets the variant and the listbox swallows mousedown", async () => {
    const w = mountList({ mobile: true });
    expect(w.attributes("data-variant")).toBe("mobile");
    const ev = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    w.get('[role="listbox"]').element.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
  });
});
