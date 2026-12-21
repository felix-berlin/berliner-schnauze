import SkBox from "@components/sk/SkBox.vue";
import SkDot from "@components/sk/SkDot.vue";
import SkLines from "@components/sk/SkLines.vue";
import SkMorse from "@components/sk/SkMorse.vue";
import SkNum from "@components/sk/SkNum.vue";
import SkScope from "@components/sk/SkScope.vue";
import SkText from "@components/sk/SkText.vue";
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
    expect(w.get('[role="status"]').text()).toBe("Lädt …");
    await w.setProps({ busy: false });
    expect(w.attributes("aria-busy")).toBe("false");
    // The region stays (so it is announced next time) and is emptied.
    expect(w.findAll('[role="status"]')).toHaveLength(1);
    expect(w.get('[role="status"]').text()).toBe("");
  });
});

describe("SkScope edge cases", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("not busy from the start shows the content at once, with no status", () => {
    const w = scope(false);
    expect(w.attributes("aria-busy")).toBe("false");
    expect(w.find(".sk-real").text()).toBe("Inhalt");
    expect(w.get('[role="status"]').text()).toBe("");
  });

  it("the delay prop drives the JS timer and the CSS fade-in, the label the status", async () => {
    const w = mount(SkScope, {
      props: { busy: true, delay: 100, label: "Ergebnis lädt …" },
      slots,
    });
    expect(w.attributes("style")).toContain("--_delay: 100ms");
    expect(w.get('[role="status"]').text()).toBe("Ergebnis lädt …");
    await vi.advanceTimersByTimeAsync(99);
    expect(w.find(".sk-probe").exists()).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(w.find(".sk-probe").exists()).toBe(true);
  });

  it("delay 0 puts the placeholder into the first frame", () => {
    const w = mount(SkScope, { props: { busy: true, delay: 0, minVisible: 0 }, slots });
    expect(w.find(".sk-probe").exists()).toBe(true);
  });

  it("renders the tag of `as`", () => {
    expect(mount(SkScope, { props: { as: "section", busy: false }, slots }).element.tagName).toBe(
      "SECTION",
    );
  });

  it("without a default slot nothing is rendered after loading (no empty wrapper)", async () => {
    const w = mount(SkScope, { props: { busy: true }, slots: { skeleton: slots.skeleton } });
    await vi.advanceTimersByTimeAsync(250);
    await w.setProps({ busy: false });
    await vi.advanceTimersByTimeAsync(300);
    expect(w.find(".sk-probe").exists()).toBe(false);
    expect(w.find(".sk-real").exists()).toBe(false);
  });

  it("busy again during the minimum hold keeps the placeholder up", async () => {
    const w = scope(true);
    await vi.advanceTimersByTimeAsync(250);
    await w.setProps({ busy: false });
    await vi.advanceTimersByTimeAsync(100);
    await w.setProps({ busy: true });
    await vi.advanceTimersByTimeAsync(400);
    expect(w.find(".sk-probe").exists()).toBe(true);
  });

  it("unmounting clears the pending timers", async () => {
    const w = scope(true);
    w.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("sk primitives", () => {
  const style = (w: { attributes: (n: string) => string | undefined }) =>
    w.attributes("style") ?? "";

  it("pass their props as custom properties, with the SPEC defaults", () => {
    expect(style(mount(SkText))).toContain("--w: 100%");
    expect(style(mount(SkText, { props: { w: "14ch" } }))).toContain("--w: 14ch");
    expect(mount(SkText, { props: { inline: true } }).classes()).toContain("sk-text-inline");
    expect(style(mount(SkDot))).toContain("--s: 40px");
    expect(style(mount(SkDot, { props: { size: 24 } }))).toContain("--s: 24px");
    expect(style(mount(SkNum))).toContain("--digits: 2");
    expect(style(mount(SkBox))).toContain("--r: 4 / 3");
    expect(style(mount(SkBox, { props: { ratio: "16 / 9" } }))).toContain("--r: 16 / 9");
  });

  it("SkLines defaults to three lines, last 62 %, and passes the width to every line", () => {
    const w = mount(SkLines, { props: { w: "30ch" } });
    expect(w.findAll(".sk-text")).toHaveLength(3);
    expect(w.attributes("style")).toContain("--last: 62%");
    expect(w.findAll(".sk-text").every((t) => t.attributes("style")?.includes("--w: 30ch"))).toBe(
      true,
    );
  });

  it("are mute: no role, no label, no text", () => {
    for (const w of [mount(SkText), mount(SkDot), mount(SkNum), mount(SkBox), mount(SkLines)]) {
      expect(w.attributes("role")).toBeUndefined();
      expect(w.attributes("aria-label")).toBeUndefined();
      expect(w.text()).toBe("");
    }
  });

  it("SkMorse takes its width from the w prop", () => {
    expect(mount(SkMorse).attributes("style")).toContain("--w: 4.2em");
    expect(mount(SkMorse, { props: { w: "3.4em" } }).attributes("style")).toContain("--w: 3.4em");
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
      .map((i) => Number.parseInt(i.attributes("style")!.match(/--dl: (\d+)ms/)![1]!, 10));
    expect(delays.map((d) => d / 110)).toEqual([0, 2, 6, 12, 14, 20, 22, 26, 30]);
  });
});
