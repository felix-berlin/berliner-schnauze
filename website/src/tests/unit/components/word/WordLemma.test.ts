import WordLemma from "@components/word/WordLemma.vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { defineComponent, h } from "vue";

const WordSealStub = defineComponent({
  emits: ["play", "progress", "end"],
  name: "WordSeal",
  props: { audioUrl: String, word: String },
  setup(_, { emit }) {
    return () =>
      h("div", [
        h("button", { id: "play", onClick: () => emit("play") }),
        h("button", { id: "progress", onClick: () => emit("progress", 0.4) }),
        h("button", { id: "end", onClick: () => emit("end") }),
      ]);
  },
});

describe("WordLemma", () => {
  it("passes pronunciation state to the Morse underline", async () => {
    const wrapper = mount(WordLemma, {
      global: { stubs: { MorseUnderline: true, WordSeal: WordSealStub } },
      props: { article: "die", audioUrl: "/testwort.mp3", word: "Testwort" },
    });
    const morse = wrapper.getComponent({ name: "MorseUnderline" });
    const seal = wrapper.getComponent(WordSealStub);

    expect(morse.props()).toMatchObject({ playing: false, word: "Testwort" });
    expect(morse.props("progress")).toBeUndefined();
    await wrapper.get("#play").trigger("click");
    expect(morse.props("playing")).toBe(true);
    expect(morse.props("progress")).toBeUndefined();

    await wrapper.get("#progress").trigger("click");
    expect(morse.props("progress")).toBe(0.4);
    await wrapper.get("#end").trigger("click");
    expect(morse.props("playing")).toBe(false);
    expect(seal.props()).toMatchObject({ audioUrl: "/testwort.mp3", word: "Testwort" });
  });

  const mountLemma = (props: InstanceType<typeof WordLemma>["$props"]) =>
    mount(WordLemma, { global: { stubs: { MorseUnderline: true, WordSeal: true } }, props });

  it("marks the size step on the lemma and sets the language for hyphenation", () => {
    const w = mountLemma({ word: "Testwort" });
    expect(w.get(".lemma").attributes("data-size")).toBe("xs");
    expect(w.get("h1").attributes("lang")).toBe("de");
    expect(
      mountLemma({ word: "a".repeat(25) })
        .get(".lemma")
        .attributes("data-size"),
    ).toBe("m");
  });

  it("puts soft hyphens at the stored compound boundary, keeps the Morse word plain", () => {
    const w = mountLemma({ decomposition: ["bier", "pinsel"], word: "Bierpinsel" });
    expect(w.get(".headword").text()).toContain("Bier\u00ADpinsel");
    expect(w.getComponent({ name: "MorseUnderline" }).props("word")).toBe("Bierpinsel");
  });

  it("splits a phrase at the first comma inside one h1: head as keyword, the rest as a block span", () => {
    const lemma = "Veilchenbukett, hast wol lange keen Veilchenbukett unter de Nese jehatt";
    const w = mountLemma({ word: lemma });
    expect(w.findAll("h1")).toHaveLength(1);
    expect(w.get(".lemma").attributes("data-size")).toBe("l");
    expect(w.get(".headword").text()).toBe("Veilchenbukett,");
    const rest = w.get("h1 .rest");
    expect(rest.element.tagName).toBe("SPAN");
    expect(rest.text()).toBe("hast wol lange keen Veilchenbukett unter de Nese jehatt");
  });

  it("keeps a 37-character word without a comma as one headword", () => {
    const w = mountLemma({ word: "a".repeat(37) });
    expect(w.find(".rest").exists()).toBe(false);
    expect(w.get(".headword").text()).toBe("a".repeat(37));
  });
});
