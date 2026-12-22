import type { RoundEntry } from "@composables/useBon";

import BonFeedback from "@components/games/BonFeedback.vue";
import { FEEDBACK_LOCK_MS } from "@composables/useBon";
import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

const right: RoundEntry = {
  correct: true,
  isReal: true,
  multiplier: 2,
  points: 20,
  slug: "knorke",
  translation: "großartig",
  word: "Knorke",
};
const wrong: RoundEntry = {
  category: "invented",
  correct: false,
  isReal: false,
  multiplier: 1,
  points: 0,
  word: "Blubberkram",
};

function fb(last: RoundEntry, extra: { gameOver?: boolean; hold?: boolean; lives?: number } = {}) {
  return mount(BonFeedback, {
    attachTo: document.body,
    props: { gameOver: false, last, lives: 2, ...extra },
  });
}

// jsdom has no PointerEvent, so a MouseEvent under the pointer event name stands in.
function fire(wrapper: ReturnType<typeof fb>, type: string, clientX = 0, pointerType = "touch") {
  const event = new MouseEvent(type, { bubbles: true, clientX });
  Object.assign(event, { pointerType });
  wrapper.find("section").element.dispatchEvent(event);
}

enableAutoUnmount(afterEach);

describe("BonFeedback.vue", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("emits next after exactly 1400 ms when right", () => {
    const wrapper = fb(right);
    vi.advanceTimersByTime(1399);
    expect(wrapper.emitted("next")).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(wrapper.emitted("next")).toHaveLength(1);
  });

  it.each([
    ["wrong", wrong, false],
    ["right but the game is over", right, true],
  ])("emits next after 3200 ms when %s", (_, last, gameOver) => {
    const wrapper = fb(last, { gameOver });
    vi.advanceTimersByTime(3199);
    expect(wrapper.emitted("next")).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(wrapper.emitted("next")).toHaveLength(1);
  });

  it("holds the time while keyboard focus is inside", () => {
    const wrapper = fb({ ...right, correct: false });
    const link = wrapper.find("a").element;
    // jsdom knows no :focus-visible.
    const matches = vi.spyOn(link, "matches").mockReturnValue(true);
    link.focus();
    vi.advanceTimersByTime(10_000);
    expect(wrapper.emitted("next")).toBeUndefined();
    link.blur();
    vi.advanceTimersByTime(1200);
    expect(wrapper.emitted("next")).toHaveLength(1);
    matches.mockRestore();
  });

  it("does not hold for a focus a click left behind", () => {
    const wrapper = fb({ ...right, correct: false });
    const link = wrapper.find("a").element;
    vi.spyOn(link, "matches").mockReturnValue(false);
    link.focus();
    vi.advanceTimersByTime(3200);
    expect(wrapper.emitted("next")).toHaveLength(1);
  });

  it("stands while held („Aufhören?“), drops taps, and goes on 1200 ms after", async () => {
    const wrapper = fb(right);
    await wrapper.setProps({ hold: true });
    vi.advanceTimersByTime(10_000);
    await wrapper.find("section").trigger("click");
    expect(wrapper.emitted("next")).toBeUndefined();
    await wrapper.setProps({ hold: false });
    vi.advanceTimersByTime(1200);
    expect(wrapper.emitted("next")).toHaveLength(1);
  });

  it("starts paused when it mounts held", () => {
    const wrapper = fb(right, { hold: true });
    vi.advanceTimersByTime(10_000);
    expect(wrapper.emitted("next")).toBeUndefined();
  });

  it("pauses on pointerenter/pointerdown and continues 1200 ms after leave/up", async () => {
    const wrapper = fb(right);
    fire(wrapper, "pointerenter");
    await nextTick();
    vi.advanceTimersByTime(10_000);
    expect(wrapper.emitted("next")).toBeUndefined();
    expect(
      wrapper.find<HTMLElement>(".c-bon-feedback .timer").element.style.animationPlayState,
    ).toBe("paused");
    fire(wrapper, "pointerleave");
    vi.advanceTimersByTime(1199);
    expect(wrapper.emitted("next")).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(wrapper.emitted("next")).toHaveLength(1);

    const touch = fb(wrong);
    fire(touch, "pointerdown", 50);
    vi.advanceTimersByTime(10_000);
    expect(touch.emitted("next")).toBeUndefined();
    fire(touch, "pointerup", 50);
    vi.advanceTimersByTime(1200);
    expect(touch.emitted("next")).toHaveLength(1);
  });

  it("a mouse stays paused after pointerup until it leaves", () => {
    const wrapper = fb(wrong);
    fire(wrapper, "pointerenter", 0, "mouse");
    fire(wrapper, "pointerup", 0, "mouse");
    vi.advanceTimersByTime(10_000);
    expect(wrapper.emitted("next")).toBeUndefined();
  });

  it("goes on at once on click or swipe, and only once", async () => {
    const clicked = fb(right);
    vi.advanceTimersByTime(FEEDBACK_LOCK_MS);
    await clicked.find("section").trigger("click");
    vi.advanceTimersByTime(5000);
    expect(clicked.emitted("next")).toHaveLength(1);

    const swiped = fb(right);
    vi.advanceTimersByTime(FEEDBACK_LOCK_MS);
    fire(swiped, "pointerdown", 10);
    fire(swiped, "pointerup", 120);
    await swiped.find("section").trigger("click");
    expect(swiped.emitted("next")).toHaveLength(1);
  });

  it("copy for a right answer: Richtig!, Knorke from x3, points", () => {
    expect(fb(right).find("b").text()).toBe("Richtig!");
    expect(fb(right).find(".fact").text()).toBe("großartig");
    expect(fb(right).find(".delta").text()).toBe("+20 Punkte");
    expect(
      fb({ ...right, multiplier: 3, points: 30 })
        .find("b")
        .text(),
    ).toBe("Knorke, weiter so!");
    expect(fb(right).find('section[data-state="right"]').exists()).toBe(true);
  });

  it.each([
    [{ ...wrong }, "Dit Wort is erfunden."],
    [{ ...wrong, category: "hochdeutsch" as const }, "Dit is Hochdeutsch."],
    [{ ...right, correct: false }, "großartig"],
  ])("wrong answer says what the word is", (last, fact) => {
    const wrapper = fb(last);
    expect(wrapper.find(".fact").text()).toBe(fact);
    expect(wrapper.find("b").text()).toBe("Daneben!");
    expect(wrapper.find(".delta").text()).toBe("Ein Leben weg, die Serie beginnt neu");
    expect(wrapper.find('section[data-state="wrong"]').exists()).toBe(true);
  });

  it("says so on the last life", () => {
    expect(fb(wrong, { gameOver: true, lives: 0 }).find(".delta").text()).toBe(
      "Dit war dein letztes Leben",
    );
  });

  it("links real words to their page in a new tab, others not", () => {
    const link = fb({ ...right, correct: false }).find("a");
    expect(link.text()).toBe("Mehr zu Knorke");
    expect(link.attributes("href")).toBe("/wort/knorke");
    expect(link.attributes("target")).toBe("_blank");
    expect(link.attributes("rel")).toBe("noopener");
    expect(fb(wrong).find("a").exists()).toBe(false);
    expect(fb(right).find("a").exists()).toBe(false);
  });

  it("announces a status text", () => {
    expect(fb(right).find("[role=status]").text()).toBe(
      "Richtig! Knorke heißt großartig. Plus 20 Punkte.",
    );
    expect(fb(wrong, { lives: 1 }).find("[role=status]").text()).toBe(
      "Daneben! Blubberkram ist erfunden. Noch 1 Leben.",
    );
    expect(fb(wrong, { lives: 0 }).find("[role=status]").text()).toBe(
      "Daneben! Blubberkram ist erfunden. Keine Leben mehr.",
    );
  });

  it("the timer bar runs for the standing time", () => {
    const bar = (w: ReturnType<typeof fb>) =>
      w.find<HTMLElement>(".c-bon-feedback .timer").element.style.animationDuration;
    expect(bar(fb(right))).toBe("1400ms");
    expect(bar(fb(wrong))).toBe("3200ms");
  });

  it("drops a tap in the lock window (the flip animation) without losing the timer, accepts one later", async () => {
    const early = fb(wrong);
    vi.advanceTimersByTime(100);
    await early.find("section").trigger("click");
    expect(early.emitted("next")).toBeUndefined();
    vi.advanceTimersByTime(3100);
    expect(early.emitted("next")).toHaveLength(1);

    const late = fb(wrong);
    vi.advanceTimersByTime(100);
    await late.find("section").trigger("click");
    vi.advanceTimersByTime(FEEDBACK_LOCK_MS - 100 + 20);
    await late.find("section").trigger("click");
    expect(late.emitted("next")).toHaveLength(1);
  });

  it("restarts the bar over the 1200 ms grace period after a pause", async () => {
    const wrapper = fb(wrong);
    fire(wrapper, "pointerenter");
    fire(wrapper, "pointerleave");
    await nextTick();
    expect(
      wrapper.find<HTMLElement>(".c-bon-feedback .timer").element.style.animationDuration,
    ).toBe("1200ms");
  });

  it("has no double space in the status text without a translation", () => {
    const text = fb({ ...right, translation: undefined })
      .find("[role=status]")
      .text();
    expect(text).toBe("Richtig! Plus 20 Punkte.");
  });

  it("resumes after a touch swipe inside the lock window", () => {
    const wrapper = fb(wrong);
    fire(wrapper, "pointerdown", 10);
    vi.advanceTimersByTime(100);
    fire(wrapper, "pointerup", 110);
    expect(wrapper.emitted("next")).toBeUndefined();
    vi.advanceTimersByTime(1200);
    expect(wrapper.emitted("next")).toHaveLength(1);
  });
});
