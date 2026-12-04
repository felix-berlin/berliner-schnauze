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
});
