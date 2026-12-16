import WordMeanings from "@components/word/WordMeanings.vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@utils/analytics", () => ({ trackEvent }));


const make = (n: number) => Array.from({ length: n }, (_, i) => `Bedeutung ${i + 1}`);
const mountIt = (n: number) => mount(WordMeanings, { props: { meanings: make(n) } });

describe("WordMeanings", () => {
  it("renders nothing without a meaning", () => {
    expect(mountIt(0).find("ol").exists()).toBe(false);
  });

  it("shows the first meaning as the gloss and all 6 without a button", () => {
    const w = mountIt(6);
    expect(w.findAll("li")).toHaveLength(6);
    expect(w.get("li .short").text()).toBe("Bedeutung 1");
    expect(w.find("button").exists()).toBe(false);
  });

  it("shows 5 of 7 and a text button that opens all of them", async () => {
    const w = mountIt(7);
    expect(w.findAll("li")).toHaveLength(5);
    const button = w.get("button.more");
    expect(button.text()).toBe("Alle 7 Übersetzungen");
    expect(button.attributes("type")).toBe("button");
    await button.trigger("click");
    expect(w.findAll("li")).toHaveLength(7);
    expect(w.find("button").exists()).toBe(false);
  });
});

describe("WordMeanings tracking", () => {
  it("tracks the expansion with the number of hidden meanings", async () => {
    const w = mountIt(7);
    await w.get("button.more").trigger("click");
    expect(trackEvent).toHaveBeenCalledWith("Word", "Meanings expanded", "", 2);
  });
});
