import type { HomeWord } from "@services/payload/home.ts";

import WordOfTheDayStage from "@components/home/WordOfTheDayStage.vue";
import WordSeal from "@components/WordSeal.vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";

import { vTooltip } from "@/directives/tooltip";

// Invented word.
const word: HomeWord = {
  article: "der",
  audioUrl: "/kiez.mp3",
  dateLabel: "Samstag, 21. November",
  example: {
    text: "In meen Kiez kennt jeder jeden.",
    translation: "In meinem Viertel kennt jeder jeden.",
  },
  ipa: "kiːts",
  lemma: "Kiez",
  meaning: "Viertel, Wohngegend",
  slug: "kiez",
};

const stage = (over: Partial<HomeWord> = {}) =>
  mount(WordOfTheDayStage, {
    global: { directives: { tooltip: vTooltip } },
    props: { word: { ...word, ...over } },
  });

describe("WordOfTheDayStage", () => {
  it("labels the lemma h2 and hides the single letters", () => {
    const h2 = stage().get("h2");
    expect(h2.attributes("aria-label")).toBe("Kiez");
    const letters = h2.findAll(":scope > span:not(.c-morse-underline)");
    expect(letters.map((s) => s.text())).toEqual(["K", "i", "e", "z"]);
    expect(letters.every((s) => s.attributes("aria-hidden") === "true")).toBe(true);
  });

  it("says how many further meanings the word has, in the singular too", () => {
    expect(stage({ moreMeanings: 2 }).text()).toContain("und 2 weitere Bedeutungen");
    expect(stage({ moreMeanings: 1 }).text()).toContain("und 1 weitere Bedeutung");
    expect(stage({ moreMeanings: 1 }).text()).not.toContain("Bedeutungen");
    expect(stage().text()).not.toContain("weitere Bedeutung");
  });

  it("shows eyebrow, date, article, meaning, example and the word link", () => {
    const w = stage();
    expect(w.text()).toContain("Wort des Tages");
    expect(w.text()).toContain("Samstag, 21. November");
    expect(w.text()).toContain(", der");
    expect(w.text()).toContain("Viertel, Wohngegend");
    expect(w.text()).toContain("„In meen Kiez kennt jeder jeden.“");
    expect(w.text()).toContain("In meinem Viertel kennt jeder jeden.");
    expect(w.get('a[href="/wort/kiez"]').text()).toContain("Zum Wort");
  });

  it("shows the no-audio pill only without audio", () => {
    expect(stage().text()).not.toContain("Noch keene Hörprobe.");
    const pill = stage({ audioUrl: undefined }).get("button.no-audio");
    expect(pill.text()).toContain("Noch keene Hörprobe.");
    expect(pill.text()).toContain("Sprichste „Kiez“ ein?");
  });

  it("renders the IPA outline aria-hidden only when the word has an IPA", () => {
    const outline = stage()
      .findAll('[aria-hidden="true"]')
      .find((e) => e.text() === "[kiːts]");
    expect(outline?.text()).toBe("[kiːts]");
    expect(stage({ ipa: undefined }).text()).not.toContain("[");
  });

  it("underlines the lemma in Morse and runs it while the word plays", async () => {
    const w = stage();
    const morse = w.get("h2 .c-morse-underline");
    expect(morse.attributes("aria-hidden")).toBe("true");
    expect(morse.attributes("data-state")).toBeUndefined();
    const seal = w.findComponent(WordSeal);
    seal.vm.$emit("play");
    seal.vm.$emit("progress", 1);
    await nextTick();
    expect(morse.attributes("data-state")).toBe("run");
    expect(morse.findAll(":scope > i").at(-1)!.attributes("data-state")).toBe("now");
    seal.vm.$emit("end");
    await nextTick();
    expect(morse.attributes("data-state")).toBeUndefined();
  });

  it("keeps the Morse loop while the duration of the recording is unknown", async () => {
    const w = stage();
    w.findComponent(WordSeal).vm.$emit("play");
    await nextTick();
    expect(w.get("h2 .c-morse-underline").attributes("data-state")).toBeUndefined();
  });

  it("shows a plain play button, no Morse ring", () => {
    const w = stage();
    expect(w.get("button").attributes("aria-label")).toBe("Kiez anhören");
    expect(w.findAll("i[data-sym]").every((i) => i.element.closest("h2"))).toBe(true);
  });

  it("has no h1", () => {
    expect(stage().find("h1").exists()).toBe(false);
  });
});
