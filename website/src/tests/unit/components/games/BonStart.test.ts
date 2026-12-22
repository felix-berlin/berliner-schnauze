import BonProbe from "@components/games/BonProbe.vue";
import BonRedeem from "@components/games/BonRedeem.vue";
import BonRound from "@components/games/BonRound.vue";
import BonStart from "@components/games/BonStart.vue";
import { enableAutoUnmount, flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@components/games/BonPlayerCode.vue", () => ({
  default: {
    emits: ["close", "play"],
    props: ["mode"],
    template:
      "<div class='mock-code' :data-mode='mode'><i class='close' @click=\"$emit('close')\" /><i class='go' @click=\"$emit('play')\" /></div>",
  },
}));

// All data invented.
const real = {
  isReal: true as const,
  meaning: "ein Testwort",
  slug: "quarkwolke",
  word: "Quarkwolke",
};
const fake = { isReal: false as const, word: "Schnurzelbart" };

enableAutoUnmount(afterEach);
// Without motion the result follows the answer at once.
beforeEach(() => vi.stubGlobal("matchMedia", () => ({ matches: false })));
afterEach(() => vi.unstubAllGlobals());

describe("BonStart", () => {
  const start = (props: Record<string, unknown> = {}) =>
    mount(BonStart, { props: { highScore: 0, linkRedeem: false, offline: false, ...props } });

  it("starts from „Los jeht’s“ and shows a record only when there is one", async () => {
    const w = start();
    expect(w.get("h1").text()).toBe("Berliner oder nich?");
    expect(w.text()).not.toContain("Dein Rekord");
    expect(w.find(".c-bon-probe").exists()).toBe(false);
    await w.get("button").trigger("click");
    expect(w.emitted("start")).toHaveLength(1);
    expect(start({ highScore: 90 }).text()).toContain("Dein Rekord: 90 Punkte");
  });

  it("says it is offline", () => {
    const w = start({ offline: true });
    expect(w.text()).toContain("Du bist gerade offline");
    expect(w.get("button").attributes("aria-disabled")).toBe("true");
  });

  it("opens the code of a shared link above everything else", async () => {
    const w = start({ linkRedeem: true });
    expect(w.get(".mock-code").attributes("data-mode")).toBe("redeem");
    await w.get(".mock-code .go").trigger("click");
    expect(w.emitted("start")).toHaveLength(1);
  });
});

describe("BonProbe", () => {
  const probe = (card: typeof real | typeof fake = real) =>
    mount(BonProbe, { attachTo: document.body, props: { card, offline: false } });
  const answer = (w: ReturnType<typeof probe>, side: "ja" | "nee") =>
    w.get(`button[data-side="${side}"]`).trigger("click");

  it("shows how to play until the card is touched, at most 3 s", async () => {
    vi.useFakeTimers();
    const touched = probe();
    await flushPromises();
    expect(touched.find('[data-state="hint"] .swipe-hint').exists()).toBe(true);
    await touched.get(".face").trigger("pointerdown");
    expect(touched.find(".swipe-hint").exists()).toBe(false);

    const idle = probe();
    await idle.vm.$nextTick();
    vi.advanceTimersByTime(3100);
    await idle.vm.$nextTick();
    expect(idle.find(".swipe-hint").exists()).toBe(false);
    vi.useRealTimers();
  });

  it("resolves a wrong answer with the meaning and the word link, never calling the API", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const w = probe();
    expect(w.get("[role=status]").text()).toBe("Karte zum Ausprobieren, zählt noch nicht.");
    await answer(w, "nee");
    await flushPromises();
    expect(w.text()).toContain("Daneben!");
    expect(w.text()).toContain("ein Testwort");
    expect(w.get("a").attributes("href")).toBe("/wort/quarkwolke");
    expect(w.get("[role=status]").text()).toBe("Macht nichts, die zählte noch nicht.");
    expect(document.activeElement?.className).toBe("head");
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("answers by arrow key and starts the real game from the result", async () => {
    const w = probe(fake);
    await w.get(".c-bon-probe, button").trigger("keydown", { key: "ArrowLeft" });
    await flushPromises();
    expect(w.text()).toContain("Richtig!");
    expect(w.text()).toContain("Dit Wort is erfunden.");
    expect(w.find("a").exists()).toBe(false);
    await w
      .findAll("button")
      .find((b) => b.text() === "Jetzt richtig spielen")!
      .trigger("click");
    expect(w.emitted("start")).toHaveLength(1);
  });
});

describe("BonRedeem", () => {
  it("opens the code form in place and closes it again", async () => {
    const w = mount(BonRedeem);
    expect(w.find(".mock-code").exists()).toBe(false);
    await w.get("button").trigger("click");
    expect(w.get(".mock-code").attributes("data-mode")).toBe("redeem");
    await w.get(".mock-code .close").trigger("click");
    expect(w.find(".mock-code").exists()).toBe(false);
  });

  it("goes to the game after „Los jeht’s“", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { assign });
    const w = mount(BonRedeem);
    await w.get("button").trigger("click");
    await w.get(".mock-code .go").trigger("click");
    expect(assign).toHaveBeenCalledWith("/games/berliner-oder-nicht#los");
    expect(w.emitted("redeemed")).toHaveLength(1);
  });
});

describe("BonRound", () => {
  const entry = (word: string, correct: boolean, extra: object = {}) => ({
    correct,
    isReal: true,
    multiplier: 1,
    points: correct ? 10 : 0,
    word,
    ...extra,
  });

  it("lists the wrong ones first and folds the known ones after five", async () => {
    const history = [
      ...Array.from({ length: 7 }, (_, i) => entry(`Ja${i}`, true)),
      entry("Falsch", false, { slug: "falsch", translation: "verkehrt" }),
      entry("Erfunden", false, { category: "invented", isReal: false }),
    ];
    const w = mount(BonRound, { props: { history } });
    expect(w.findAll("h3").map((h) => h.text())).toEqual(["Daneben jelegen 2", "Jewusst 7"]);
    expect(w.findAll("li")).toHaveLength(2 + 5);
    expect(w.get('a[href="/wort/falsch"]').text()).toContain("verkehrt");
    expect(w.findAll("li")[1]!.text()).toContain("erfunden");
    await w.get("button").trigger("click");
    expect(w.findAll("li")).toHaveLength(9);
  });

  it("leaves an empty column out", () => {
    const w = mount(BonRound, { props: { history: [entry("Ja", true)] } });
    expect(w.findAll("h3")).toHaveLength(1);
  });
});
