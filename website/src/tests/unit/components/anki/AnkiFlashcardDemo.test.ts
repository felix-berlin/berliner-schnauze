import AnkiFlashcardDemo from "@components/anki/AnkiFlashcardDemo.vue";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@utils/analytics", () => ({ trackEvent }));

const cards = [
  { example: "Ick hab’n Jieper.", meaning: "Appetit", title: "Jieper" },
  { article: "die", example: "Dit is mir Wurscht wie Stulle!", meaning: "Brot", title: "Stulle" },
];

let reducedMotion = false;
beforeEach(() => {
  reducedMotion = false;
  trackEvent.mockClear();
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reducedMotion && query === "(prefers-reduced-motion: reduce)",
  }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const render = async (props: Partial<InstanceType<typeof AnkiFlashcardDemo>["$props"]> = {}) => {
  const wrapper = mount(AnkiFlashcardDemo, {
    attachTo: document.body,
    props: { cards, liteUrl: "https://example.test/lite.apkg", liteWords: "603", ...props },
  });
  await flushPromises();
  return wrapper;
};

const word = (w: VueWrapper) => w.find(".word").text();
const count = (w: VueWrapper) => w.find(".count").text().replace(/\s+/g, " ");
const flip = async (w: VueWrapper) => {
  await w.get(".flip button").trigger("click");
  await flushPromises();
};
const rate = async (w: VueWrapper, label: string) => {
  const button = w.findAll("button.front").find((b) => b.text().includes(label));
  if (!button) throw new Error(`no compartment "${label}"`);
  await button.trigger("click");
  vi.advanceTimersByTime(420);
  await flushPromises();
};
const sorted = (w: VueWrapper) =>
  w.findAll(".sorted").map((el) => Number(el.attributes("style")?.match(/--_cards: (\d+)/)?.[1]));

describe("AnkiFlashcardDemo", () => {
  it("renders nothing without cards", async () => {
    const wrapper = await render({ cards: [] });
    expect(wrapper.find(".c-anki-flashcard").exists()).toBe(false);
  });

  it("shows the question only, with compartments that are no buttons", async () => {
    const wrapper = await render();
    expect(word(wrapper)).toBe("Jieper");
    expect(wrapper.text()).not.toContain("Appetit");
    expect(count(wrapper)).toBe("Noch 2 heute");
    expect(wrapper.findAll("button")).toHaveLength(1);
    expect(wrapper.findAll(".edge")).toHaveLength(1);
    expect(wrapper.get("[aria-live]").text()).toBe("Probier’s aus: umdrehen, dann einsortieren.");
    expect(document.activeElement).toBe(document.body);
  });

  it("turns the card, names the compartments and moves focus to the first", async () => {
    const wrapper = await render();
    await flip(wrapper);
    expect(wrapper.text()).toContain("Appetit");
    expect(wrapper.text()).toContain("„Ick hab’n Jieper.“");
    const fronts = wrapper.findAll("button.front");
    expect(fronts.map((b) => b.text().replace(/\s+/g, " "))).toEqual([
      "Nochmal, gleich",
      "Schwer, morgen",
      "Gut, in 3 Tagen",
      "Einfach, in 1 Woche",
    ]);
    expect(document.activeElement).toBe(fronts[0]?.element);
    expect(trackEvent).toHaveBeenCalledWith("Anki", "Demo Flip", "anki-demo");
  });

  it("sorts the card in after the flight and ignores clicks meanwhile", async () => {
    const wrapper = await render();
    await flip(wrapper);
    const good = wrapper.findAll("button.front")[2]!;
    await good.trigger("click");
    await good.trigger("click");
    expect(wrapper.get(".card").attributes("data-state")).toBe("flying");
    vi.advanceTimersByTime(420);
    await flushPromises();
    expect(sorted(wrapper)).toEqual([0, 0, 1, 0]);
    expect(word(wrapper)).toBe("Stulle");
    expect(wrapper.find(".article").text()).toBe("die");
    expect(wrapper.get("[aria-live]").text()).toBe("„Jieper“ siehst du in 3 Tagen wieder.");
    expect(document.activeElement).toBe(wrapper.get(".flip button").element);
    expect(trackEvent.mock.calls.filter(([, a]) => a === "Demo Rate")).toEqual([
      ["Anki", "Demo Rate", "good"],
    ]);
  });

  it("puts a „Nochmal“ card under the deck and takes it out of compartment 1 when it returns", async () => {
    reducedMotion = true;
    const wrapper = await render();
    await flip(wrapper);
    await rate(wrapper, "Nochmal");
    expect(count(wrapper)).toBe("Noch 2 heute");
    expect(sorted(wrapper)).toEqual([1, 0, 0, 0]);
    await flip(wrapper);
    await rate(wrapper, "Einfach");
    expect(word(wrapper)).toBe("Jieper");
    expect(count(wrapper)).toBe("Noch 1 heute");
    expect(sorted(wrapper)).toEqual([0, 0, 0, 1]);
    expect(wrapper.findAll(".edge")).toHaveLength(0);
  });

  it("ends with the Lite link and starts over", async () => {
    reducedMotion = true;
    const wrapper = await render();
    await flip(wrapper);
    await rate(wrapper, "Schwer");
    await flip(wrapper);
    await rate(wrapper, "Gut");
    expect(wrapper.text()).toContain("Fertig für heute.");
    expect(wrapper.text()).toContain("Morgen ist wieder eine dran. In der Lite sind’s 603 Wörter.");
    const link = wrapper.get("a[data-lite]");
    expect(link.attributes("download")).toBeDefined();
    expect(link.attributes("data-track")).toBe("Download Lite|demo-done");
    expect(document.activeElement).toBe(link.element);
    expect(trackEvent).toHaveBeenCalledWith("Anki", "Demo Done", "anki-demo");

    await wrapper.get("button.again").trigger("click");
    await flushPromises();
    expect(word(wrapper)).toBe("Jieper");
    expect(sorted(wrapper)).toEqual([0, 0, 0, 0]);
    expect(document.activeElement).toBe(wrapper.get(".flip button").element);
  });

  it("says the next cards wait when nothing is due tomorrow, without a Lite link", async () => {
    reducedMotion = true;
    const wrapper = await render({ cards: cards.slice(0, 1), liteUrl: undefined });
    await flip(wrapper);
    await rate(wrapper, "Gut");
    expect(wrapper.text()).toContain("Die nächsten warten schon im Kasten.");
    expect(wrapper.find("a").exists()).toBe(false);
    expect(document.activeElement).toBe(wrapper.get("button.again").element);
  });
});
