import BerlinerOderNicht from "@components/games/BerlinerOderNicht.vue";
import { $bonStats } from "@stores/bonStats";
import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick, ref } from "vue";

const { mockAbort, mockAdvance, mockAnswer, mockEnd, mockRetry, mockStart, mockVibrate } =
  vi.hoisted(() => ({
    mockAbort: vi.fn(),
    mockAdvance: vi.fn(),
    mockAnswer: vi.fn(),
    mockEnd: vi.fn(),
    mockRetry: vi.fn(),
    mockStart: vi.fn(),
    mockVibrate: vi.fn(),
  }));

const online = ref(true);
const phase = ref("intro");
const card = ref<{ id: string; word: string } | null>(null);
const last = ref<Record<string, unknown> | null>(null);
const lives = ref(3);
const stack = ref(1);
const history = ref<Record<string, unknown>[]>([]);
const endedEarly = ref(false);
const finishing = ref(false);
const previousHighScore = ref(0);
const error = ref<{ message: string; retryable: boolean }>();

vi.mock("@composables/useBon", () => ({
  CARD_LOCK_MS: 320,
  FEEDBACK_LOCK_MS: 480,
  useBon: () => ({
    abort: mockAbort,
    advance: mockAdvance,
    answer: mockAnswer,
    bestStreak: ref(0),
    card,
    cardInStack: ref(1),
    end: mockEnd,
    endedEarly,
    error,
    finishError: ref(),
    finishing,
    history,
    last,
    lives,
    multiplier: ref(1),
    phase,
    previousHighScore,
    result: ref({ rank: 3 }),
    retry: mockRetry,
    retryFinish: vi.fn(),
    score: ref(0),
    stack,
    start: mockStart,
    streak: ref(0),
    tag: ref("K7QX"),
  }),
}));

vi.mock("@vueuse/core", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useOnline: () => online,
  useVibrate: () => ({ vibrate: mockVibrate }),
}));

vi.mock("@components/games/BonPlayerCode.vue", () => ({
  default: { template: "<section class='mock-code' />" },
}));
vi.mock("@components/games/BonResult.vue", () => ({
  default: {
    emits: ["restart"],
    props: ["result", "history", "endedEarly", "playerName", "previousHighScore", "score"],
    template:
      "<div class='mock-result' :data-name='playerName' :data-early='endedEarly' :data-rank='result?.rank' :data-n='history.length' @click=\"$emit('restart')\" />",
  },
}));
vi.mock("@components/games/BonFeedback.vue", () => ({
  default: {
    emits: ["next"],
    props: ["last", "gameOver", "lives", "hold"],
    template:
      "<button class='mock-feedback' :data-hold='hold' @click=\"$emit('next')\">{{ gameOver }}</button>",
  },
}));
vi.mock("@components/games/BonCard.vue", () => ({
  default: {
    emits: ["answer", "asking", "end", "retry"],
    props: ["word", "showSwipeHint", "locked", "state", "number", "error"],
    template:
      "<div><slot /><button class='mock-card' :data-state='state' :data-n='number' @click=\"$emit('answer', true)\">{{ word }}</button><b class='mock-hint'>{{ showSwipeHint }}</b><i class='mock-ask' @click=\"$emit('asking', true)\" /><i class='mock-end' @click=\"$emit('end')\" /><i class='mock-retry' @click=\"$emit('retry')\" /></div>",
  },
}));

const history_replace = (url: string) => window.history.replaceState(null, "", url);

// Each mount registers a document key listener; leaked ones would answer twice.
enableAutoUnmount(afterEach);

describe("BerlinerOderNicht", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    phase.value = "intro";
    card.value = null;
    last.value = null;
    lives.value = 3;
    stack.value = 1;
    history.value = [];
    endedEarly.value = false;
    error.value = undefined;
    finishing.value = false;
    previousHighScore.value = 0;
    online.value = true;
    $bonStats.setKey("hasSeenIntro", false);
    $bonStats.setKey("playerName", "");
    sessionStorage.clear();
  });

  it("shows the start first and starts the game from it", async () => {
    const wrapper = mount(BerlinerOderNicht, { slots: { default: "<h2>So jeht’s</h2>" } });
    expect(wrapper.get("h1").text()).toBe("Berliner oder nich?");
    expect(wrapper.get("[data-slot]").attributes("hidden")).toBeUndefined();
    await wrapper.get(".c-bon-start button").trigger("click");
    expect(mockStart).toHaveBeenCalledOnce();
  });

  it("hides the server rendered sections while playing", () => {
    phase.value = "play";
    card.value = { id: "1", word: "Quatsch" };
    const wrapper = mount(BerlinerOderNicht, { slots: { default: "<h2>So jeht’s</h2>" } });
    expect(wrapper.get("[data-slot]").attributes("hidden")).toBeDefined();
    expect(wrapper.get("h1").text()).toBe("Berliner oder nich? Spiel läuft");
  });

  it("passes offline to the start and does not start", async () => {
    online.value = false;
    const wrapper = mount(BerlinerOderNicht);
    expect(wrapper.find(".c-state[data-variant~='offline']").exists()).toBe(true);
    await wrapper.get(".c-bon-start button").trigger("click");
    expect(mockStart).not.toHaveBeenCalled();
  });

  it("peeks the link code without consuming it", async () => {
    sessionStorage.setItem("bonRedeem", "ABCD-EFGH-JKLM");
    const wrapper = mount(BerlinerOderNicht);
    await nextTick();
    expect(wrapper.find(".c-bon-start .redeem .mock-code").exists()).toBe(true);
    expect(sessionStorage.getItem("bonRedeem")).toBe("ABCD-EFGH-JKLM");
  });

  it("starts at once from #los and drops the anchor", () => {
    history_replace("/games/berliner-oder-nicht?x=1#los");
    mount(BerlinerOderNicht);
    expect(mockStart).toHaveBeenCalledOnce();
    expect(location.hash).toBe("");
    expect(location.search).toBe("?x=1");
    history_replace("/");
  });

  it("starts when #los is set later on the same page (redeemed code)", () => {
    mount(BerlinerOderNicht);
    history_replace("/games/berliner-oder-nicht#los");
    window.dispatchEvent(new Event("hashchange"));
    expect(mockStart).toHaveBeenCalledOnce();
    history_replace("/");
  });

  it("does not answer while „Aufhören?“ is open", async () => {
    phase.value = "play";
    card.value = { id: "1", word: "Quatsch" };
    const wrapper = mount(BerlinerOderNicht);
    await wrapper.find(".mock-ask").trigger("click");
    await wrapper.find(".mock-card").trigger("click");
    expect(mockAnswer).not.toHaveBeenCalled();
  });

  it("plays: shows the card, marks the intro as seen and answers", async () => {
    phase.value = "play";
    card.value = { id: "1", word: "Quatsch" };
    const wrapper = mount(BerlinerOderNicht);
    expect(wrapper.find(".c-bon-hud").exists()).toBe(true);
    await wrapper.find(".mock-card").trigger("click");
    expect($bonStats.get().hasSeenIntro).toBe(true);
    expect(mockAnswer).toHaveBeenCalledWith(true);
  });

  it("vibrates by correctness when an answer lands", async () => {
    mount(BerlinerOderNicht);
    last.value = { correct: true, isReal: true, word: "a" };
    await nextTick();
    expect(mockVibrate).toHaveBeenLastCalledWith([50]);
    last.value = { correct: false, isReal: false, word: "b" };
    await nextTick();
    expect(mockVibrate).toHaveBeenLastCalledWith([80, 60, 80]);
  });

  it.each(["loading", "error"])("hands the %s state to the card", (state) => {
    phase.value = state;
    const wrapper = mount(BerlinerOderNicht);
    expect(wrapper.get(".mock-card").attributes("data-state")).toBe(state);
  });

  it("retries from the card", async () => {
    phase.value = "error";
    await mount(BerlinerOderNicht).get(".mock-retry").trigger("click");
    expect(mockRetry).toHaveBeenCalledOnce();
  });

  describe("over", () => {
    it("hands the run to the result and restarts from it", async () => {
      phase.value = "over";
      endedEarly.value = true;
      history.value = [{ correct: true }];
      $bonStats.setKey("playerName", "Berta");
      const wrapper = mount(BerlinerOderNicht);
      const r = wrapper.find(".mock-result");
      expect(r.attributes()).toMatchObject({
        "data-early": "true",
        "data-n": "1",
        "data-name": "Berta",
        "data-rank": "3",
      });
      await r.trigger("click");
      expect(mockStart).toHaveBeenCalledOnce();
    });
  });

  describe("feedback", () => {
    const key = (k: string, init: KeyboardEventInit = {}, target: EventTarget = document.body) =>
      target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: k, ...init }));

    beforeEach(() => {
      vi.useFakeTimers();
      card.value = { id: "1", word: "Quatsch" };
      last.value = { correct: true, isReal: true, word: "Quatsch" };
      phase.value = "feedback";
    });
    afterEach(() => vi.useRealTimers());

    it("advances on next at once: BonFeedback owns the tap lock, a dropped emit would stick", async () => {
      const wrapper = mount(BerlinerOderNicht);
      await nextTick();
      await wrapper.find(".mock-feedback").trigger("click");
      expect(mockAdvance).toHaveBeenCalledOnce();
    });

    it("keeps focus on the pressed answer button through the feedback", async () => {
      phase.value = "play";
      const wrapper = mount(BerlinerOderNicht, { attachTo: document.body });
      const button = wrapper.find<HTMLButtonElement>(".mock-card").element;
      button.focus();
      await wrapper.find(".mock-card").trigger("click");
      phase.value = "feedback";
      await nextTick();
      expect(document.activeElement).toBe(button);
    });

    it("holds the feedback and ignores keys while „Aufhören?“ is open", async () => {
      const wrapper = mount(BerlinerOderNicht);
      await nextTick();
      vi.advanceTimersByTime(480);
      await wrapper.get(".mock-ask").trigger("click");
      expect(wrapper.get(".mock-feedback").attributes("data-hold")).toBe("true");
      key("ArrowRight");
      expect(mockAdvance).not.toHaveBeenCalled();
    });

    it.each(["ArrowLeft", "ArrowRight", "Enter", " "])("%s advances after the lock", async (k) => {
      mount(BerlinerOderNicht);
      await nextTick();
      key(k);
      expect(mockAdvance).not.toHaveBeenCalled();
      vi.advanceTimersByTime(480);
      key(k);
      expect(mockAdvance).toHaveBeenCalledOnce();
    });

    it("leaves Enter on a link alone and ignores modifiers", async () => {
      mount(BerlinerOderNicht, { attachTo: document.body });
      await nextTick();
      vi.advanceTimersByTime(480);
      const link = document.createElement("a");
      document.body.append(link);
      key("Enter", {}, link);
      key("ArrowRight", { shiftKey: true });
      expect(mockAdvance).not.toHaveBeenCalled();
      link.remove();
    });

    it("passes game over only when no lives are left", () => {
      expect(mount(BerlinerOderNicht).find(".mock-feedback").text()).toBe("false");
      lives.value = 0;
      expect(mount(BerlinerOderNicht).find(".mock-feedback").text()).toBe("true");
    });
  });

  describe("play", () => {
    const key = (k: string, target: EventTarget = document.body) =>
      target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: k }));

    beforeEach(() => {
      vi.useFakeTimers();
      phase.value = "play";
      card.value = { id: "1", word: "Quatsch" };
    });
    afterEach(() => vi.useRealTimers());

    it("hints the swipe on the very first card until the intro is seen", () => {
      expect(mount(BerlinerOderNicht).find(".mock-hint").text()).toBe("true");
      $bonStats.setKey("hasSeenIntro", true);
      expect(mount(BerlinerOderNicht).find(".mock-hint").text()).toBe("false");
    });

    it.each([
      ["ArrowLeft", false],
      ["ArrowRight", true],
    ])("answers with %s", (name, real) => {
      mount(BerlinerOderNicht);
      key(name);
      expect(mockAnswer.mock.calls).toEqual([[real]]);
    });

    it("ignores keys outside play, in text fields, with modifiers and after unmount", async () => {
      const wrapper = mount(BerlinerOderNicht, { attachTo: document.body });
      const input = document.createElement("input");
      document.body.append(input);
      key("ArrowLeft", input);
      input.dispatchEvent(
        new KeyboardEvent("keydown", { altKey: true, bubbles: true, key: "ArrowLeft" }),
      );
      phase.value = "feedback";
      await nextTick();
      key("ArrowLeft");
      phase.value = "play";
      await nextTick();
      wrapper.unmount();
      key("ArrowRight");
      expect(mockAnswer).not.toHaveBeenCalled();
      input.remove();
    });

    it("locks after an answer until the next card has risen (320 ms)", async () => {
      mount(BerlinerOderNicht);
      key("ArrowRight");
      key("ArrowRight");
      expect(mockAnswer).toHaveBeenCalledOnce();
      phase.value = "feedback";
      await nextTick();
      phase.value = "play";
      await nextTick();
      key("ArrowLeft");
      expect(mockAnswer).toHaveBeenCalledOnce();
      vi.advanceTimersByTime(320);
      key("ArrowLeft");
      expect(mockAnswer).toHaveBeenCalledTimes(2);
    });

    it("keeps the start up while the first cards load, then shows the card", async () => {
      phase.value = "intro";
      const wrapper = mount(BerlinerOderNicht);
      phase.value = "loading";
      await nextTick();
      expect(wrapper.find(".c-bon-start").exists()).toBe(true);
      card.value = { id: "0", word: "Kiez" };
      phase.value = "play";
      await nextTick();
      expect(wrapper.find(".c-bon-start").exists()).toBe(false);
      expect(wrapper.find(".mock-card").exists()).toBe(true);
    });

    it("keeps the game up while a run is finished, then shows the result", async () => {
      card.value = { id: "0", word: "Kiez" };
      phase.value = "play";
      const wrapper = mount(BerlinerOderNicht);
      finishing.value = true;
      phase.value = "loading";
      await nextTick();
      expect(wrapper.find(".mock-card").exists()).toBe(true);
      phase.value = "over";
      await nextTick();
      expect(wrapper.find(".mock-result").exists()).toBe(true);
    });

    it("goes straight back to the start when nothing was answered", async () => {
      await mount(BerlinerOderNicht).get(".mock-end").trigger("click");
      expect(mockAbort).toHaveBeenCalledOnce();
      expect(mockEnd).not.toHaveBeenCalled();
    });

    it("ends the run once something was answered", async () => {
      history.value = [{ correct: true }];
      await mount(BerlinerOderNicht).get(".mock-end").trigger("click");
      expect(mockEnd).toHaveBeenCalledOnce();
      expect(mockAbort).not.toHaveBeenCalled();
    });
  });
});
