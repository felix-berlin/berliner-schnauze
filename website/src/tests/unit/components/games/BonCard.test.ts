import BonCard from "@components/games/BonCard.vue";
import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

const { mockTrack } = vi.hoisted(() => ({ mockTrack: vi.fn() }));
vi.mock("@utils/analytics", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  trackContentImpressionsWithinNode: mockTrack,
}));

// The card section is named by its word (aria-labelledby): find it by that, not by tag or part.
const CARD = '[aria-labelledby="bon-word"]';
const base = {
  answered: true,
  locked: false,
  number: 4,
  showSwipeHint: false,
  state: "question" as const,
  word: "Schnauze",
};
const WIDTH = 400;

enableAutoUnmount(afterEach);

type Props = InstanceType<typeof BonCard>["$props"];

function card(props: Partial<Props> = {}) {
  const wrapper = mount(BonCard, { attachTo: document.body, props: { ...base, ...props } });
  // Only the question state has a card to drag.
  const el = wrapper.find(CARD);
  if (el.exists()) el.element.getBoundingClientRect = () => ({ width: WIDTH }) as DOMRect;
  return wrapper;
}

function fire(target: { element: Element }, type: string, clientX: number) {
  target.element.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX, pointerId: 1 }));
}

/** Drags the card by dx px, taking `ms` milliseconds, and releases it. */
async function drag(wrapper: ReturnType<typeof card>, dx: number, ms: number) {
  const target = wrapper.find(CARD);
  fire(target, "pointerdown", 200);
  vi.advanceTimersByTime(ms);
  fire(target, "pointermove", 200 + dx);
  fire(target, "pointerup", 200 + dx);
}

describe("BonCard.vue", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("renders the word as h2, the question and the running count", () => {
    const wrapper = card();
    expect(wrapper.find("h2").text()).toBe("Schnauze");
    expect(wrapper.text()).toContain("Berlinerisch oder nich?");
    expect(wrapper.text()).toContain("Karte 4");
  });

  it("the feedback takes the card's place, wrapped in [data-slot]; the answers stay locked", () => {
    const wrapper = mount(BonCard, {
      props: { ...base, chosen: true, state: "feedback" },
      slots: { default: "<p class='fb'>Richtig!</p>" },
    });
    expect(wrapper.find(CARD).exists()).toBe(false);
    expect(wrapper.find(".c-bon-card [data-slot] > .fb").text()).toBe("Richtig!");
    const buttons = wrapper.findAll("button[aria-keyshortcuts]");
    expect(buttons.map((b) => b.attributes("aria-disabled"))).toEqual(["true", "true"]);
    expect(buttons.map((b) => b.attributes("data-chosen"))).toEqual([undefined, "true"]);
    expect(wrapper.text()).toContain("Geht gleich weiter. Maus auf der Karte hält an.");
  });

  it.each([
    ["question", "Wischen geht auch."],
    ["feedback", "Geht gleich weiter. Tippen für sofort."],
  ] as const)("words the %s hint for touch", (state, hint) => {
    vi.stubGlobal("matchMedia", () => ({
      addEventListener: vi.fn(),
      matches: true,
      removeEventListener: vi.fn(),
    }));
    expect(card({ state }).text()).toContain(hint);
    vi.unstubAllGlobals();
  });

  it("says the result is next on the last life", () => {
    expect(card({ lastLife: true, state: "feedback" }).text()).toContain(
      "Gleich kommt dein Ergebnis.",
    );
  });

  it("shows a skeleton while loading", () => {
    const wrapper = card({ state: "loading" });
    expect(wrapper.find(".c-skeleton").exists()).toBe(true);
    expect(wrapper.find("[role=status]").text()).toBe("Neue Karten werden jemischt …");
  });

  it.each([
    [
      { message: "weg", retryable: true },
      "Die Karten sind nicht angekommen. Deine Punkte und Leben bleiben dir.",
      "Nochmal versuchen",
    ],
    [
      { message: "Spiel nich jefunden.", retryable: false },
      "Spiel nich jefunden. Diese Runde geht nicht weiter.",
      "Neue Runde",
    ],
  ])("explains a failed call in an alert", async (error, text, label) => {
    const wrapper = card({ error, state: "error" });
    const alert = wrapper.get("[role=alert]");
    expect(alert.get("h2").text()).toBe("Hat nich jeklappt");
    expect(alert.text()).toContain(text);
    expect(alert.get("button").text()).toBe(label);
    await alert.get("button").trigger("click");
    expect(wrapper.emitted("retry")).toHaveLength(1);
  });

  it("has two answer buttons with shortcuts and emits on click", async () => {
    const wrapper = card();
    const [nee, ja] = wrapper.findAll("button");
    expect(nee?.text()).toBe("Neeerfunden oder Hochdeutsch");
    expect(nee?.attributes("aria-keyshortcuts")).toBe("ArrowLeft");
    expect(ja?.text()).toBe("JaBerlinerisch");
    expect(ja?.attributes("aria-keyshortcuts")).toBe("ArrowRight");
    await nee!.trigger("click");
    await ja!.trigger("click");
    expect(wrapper.emitted("answer")).toEqual([[false], [true]]);
  });

  it("explains the keys once", () => {
    const wrapper = card();
    expect(wrapper.text()).toContain("Die Pfeiltasten gehen auch.");
    expect(wrapper.find("button.c-textlink").text()).toBe("Runde beenden");
  });

  it("tracks an impression again when the word changes without remounting", async () => {
    const wrapper = card();
    mockTrack.mockClear();
    await wrapper.setProps({ word: "Kiez" });
    await nextTick();
    expect(mockTrack).toHaveBeenCalledOnce();
  });

  it("ends at once while nothing was answered", async () => {
    const wrapper = card({ answered: false });
    await wrapper.find("button.c-textlink").trigger("click");
    expect(wrapper.emitted("end")).toHaveLength(1);
    expect(wrapper.find("[role=alertdialog]").exists()).toBe(false);
  });

  describe("„Aufhören?“", () => {
    const ask = async () => {
      const wrapper = card();
      await wrapper.find("button.c-textlink").trigger("click");
      await nextTick();
      return wrapper;
    };
    const button = (wrapper: ReturnType<typeof card>, label: string) =>
      wrapper.findAll("button").find((b) => b.text() === label)!;

    it("asks first and focuses Weiterspielen", async () => {
      const wrapper = await ask();
      expect(wrapper.get("[role=alertdialog]").text()).toContain(
        "Aufhören? Dann zählt die Runde nicht für die Rangliste.",
      );
      expect(wrapper.emitted("update:asking")).toEqual([[true]]);
      expect(wrapper.emitted("end")).toBeUndefined();
      expect(document.activeElement).toBe(button(wrapper, "Weiterspielen").element);
    });

    it("ends on „Runde beenden“", async () => {
      const wrapper = await ask();
      await button(wrapper, "Runde beenden").trigger("click");
      expect(wrapper.emitted("end")).toHaveLength(1);
    });

    it.each(["button", "Escape"])("closes by %s and gives the focus back", async (how) => {
      const wrapper = await ask();
      if (how === "button") await button(wrapper, "Weiterspielen").trigger("click");
      else document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      await nextTick();
      await nextTick();
      expect(wrapper.find("[role=alertdialog]").exists()).toBe(false);
      expect(wrapper.emitted("update:asking")).toEqual([[true], [false]]);
      expect(wrapper.emitted("end")).toBeUndefined();
      expect(document.activeElement).toBe(wrapper.find("button.c-textlink").element);
    });
  });

  it("answers after a drag over 30 % of the width, right = Ja, left = Nee", async () => {
    const wrapper = card();
    await drag(wrapper, WIDTH * 0.3 + 1, 1000);
    await drag(wrapper, -(WIDTH * 0.3 + 1), 1000);
    expect(wrapper.emitted("answer")).toEqual([[true], [false]]);
  });

  it("answers after a fast flick under 30 % (> 0.5 px/ms)", async () => {
    const wrapper = card();
    await drag(wrapper, 60, 100);
    expect(wrapper.emitted("answer")).toEqual([[true]]);
  });

  it("springs back without emitting below the thresholds", async () => {
    const wrapper = card();
    await drag(wrapper, 60, 1000);
    expect(wrapper.emitted("answer")).toBeUndefined();
    expect(wrapper.find<HTMLElement>(CARD).element.style.transform).toBe("");
  });

  it("rotates with the drag, at most 14 degrees, and shows the overlay", async () => {
    const wrapper = card();
    const target = wrapper.find(CARD);
    fire(target, "pointerdown", 200);
    fire(target, "pointermove", 600);
    await nextTick();
    expect((target.element as HTMLElement).style.transform).toContain("rotate(14deg)");
    expect(wrapper.find('[data-side="ja"]').attributes("aria-hidden")).toBe("true");
  });

  it("does nothing while locked", async () => {
    const wrapper = card({ locked: true });
    for (const b of wrapper.findAll("button[aria-keyshortcuts]")) await b.trigger("click");
    await drag(wrapper, 300, 100);
    expect(wrapper.emitted("answer")).toBeUndefined();
    expect(wrapper.findAll("button[aria-keyshortcuts]")[0]?.attributes("aria-disabled")).toBe(
      "true",
    );
  });

  it("renders the swipe hint only when asked, and drops it after 3 s", async () => {
    expect(card().find(".c-bon-card .swipe-hint").exists()).toBe(false);
    const wrapper = card({ showSwipeHint: true });
    expect(wrapper.find(".c-bon-card .swipe-hint").exists()).toBe(true);
    vi.advanceTimersByTime(3100);
    await wrapper.vm.$nextTick();
    expect(wrapper.find(".c-bon-card .swipe-hint").exists()).toBe(false);
  });
});
