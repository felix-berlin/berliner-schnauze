import type { WordRef } from "@utils/wordHelper";

import RandomWordButton from "@components/RandomWordButton.vue";
import { mount } from "@vue/test-utils";
import { describe, it, expect } from "vitest";

describe("RandomWordButton.vue", () => {
  it("renders a random word when passed", () => {
    const words: WordRef[] = [
      { berlinerisch: "Wort1", id: 1, slug: "word1" },
      { berlinerisch: "Wort2", id: 2, slug: "word2" },
    ];

    const wrapper = mount(RandomWordButton, {
      props: { words },
    });

    // Check that the component is a Vue instance
    expect(wrapper.vm).toBeTruthy();

    // Check that the rendered href contains one of the word slugs
    const href = wrapper.find("a").attributes("href");
    expect(words.some((word) => href?.includes(word.slug))).toBe(true);
  });
});
