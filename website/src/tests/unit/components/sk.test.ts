import SkLines from "@components/sk/SkLines.vue";
import SkMorse from "@components/sk/SkMorse.vue";
import SkScope from "@components/sk/SkScope.vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const slots = { default: "<p>Inhalt</p>", skeleton: '<span class="sk-probe" />' };
const scope = (busy: boolean) => mount(SkScope, { props: { busy }, slots });

describe("SkScope", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("renders no placeholder before 250 ms, then shows it", async () => {
    const w = scope(true);
    await vi.advanceTimersByTimeAsync(249);
    expect(w.find(".sk-probe").exists()).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(w.find(".sk-probe").exists()).toBe(true);
  });

  it("keeps a visible placeholder for at least 300 ms", async () => {
    const w = scope(true);
    await vi.advanceTimersByTimeAsync(250);
    await w.setProps({ busy: false });
    await vi.advanceTimersByTimeAsync(299);
    expect(w.find(".sk-probe").exists()).toBe(true);
    expect(w.find(".sk-real").exists()).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(w.find(".sk-probe").exists()).toBe(false);
    expect(w.find(".sk-real").text()).toBe("Inhalt");
  });

  it("a fast answer shows the content and never a placeholder", async () => {
    const w = scope(true);
    await vi.advanceTimersByTimeAsync(100);
    await w.setProps({ busy: false });
    await vi.advanceTimersByTimeAsync(1000);
    expect(w.find(".sk-probe").exists()).toBe(false);
    expect(w.find(".sk-real").exists()).toBe(true);
  });

  it("follows busy in aria-busy and has exactly one status while loading", async () => {
    const w = scope(true);
    expect(w.attributes("aria-busy")).toBe("true");
    expect(w.findAll('[role="status"]')).toHaveLength(1);
    await w.setProps({ busy: false });
    expect(w.attributes("aria-busy")).toBe("false");
    expect(w.findAll('[role="status"]')).toHaveLength(0);
  });
});

describe("SkLines", () => {
  it("renders n lines and passes the width of the last one", () => {
    const w = mount(SkLines, { props: { last: "40%", n: 4 } });
    expect(w.findAll(".sk-text")).toHaveLength(4);
    expect(w.attributes("style")).toContain("--last: 40%");
  });
});

describe("SkMorse", () => {
  it("WART is 9 symbols: .-- .- .-. - (the SPEC says 10, the letters and the mock give 9)", () => {
    const w = mount(SkMorse);
    const marks = w.findAll("i").map((i) => (i.classes("l") ? "-" : "."));
    expect(marks.join("")).toBe(".--" + ".-" + ".-." + "-");
    expect(w.findAll("i.g")).toHaveLength(3);
  });

  it("follows the SPEC schedule at 110 ms per unit and is hidden from screen readers", () => {
    const w = mount(SkMorse);
    expect(w.attributes("aria-hidden")).toBe("true");
    const delays = w
      .findAll("i")
      .map((i) => Number.parseInt(i.attributes("style")!.match(/--dl: (\d+)ms/)![1], 10));
    expect(delays.map((d) => d / 110)).toEqual([0, 2, 6, 12, 14, 20, 22, 26, 30]);
  });
});
