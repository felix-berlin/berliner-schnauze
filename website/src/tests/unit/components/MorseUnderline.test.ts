import MorseUnderline from "@components/MorseUnderline.vue";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, nextTick } from "vue";
import { renderToString } from "vue/server-renderer";

// jsdom has no matchMedia: answer the two queries the component asks.
const media = (matches: Record<string, boolean>) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    addEventListener: () => {},
    addListener: () => {},
    matches: matches[query] ?? false,
    media: query,
    removeEventListener: () => {},
    removeListener: () => {},
  }));

const HOVER = "(hover: hover)";
const REDUCE = "(prefers-reduced-motion: reduce)";

const underline = async (props: Partial<InstanceType<typeof MorseUnderline>["$props"]> = {}) => {
  const w = mount(MorseUnderline, { props: { word: "Kiez", ...props } });
  await flushPromises();
  return w;
};

const states = (w: Awaited<ReturnType<typeof underline>>) =>
  w.findAll(".c-morse-underline > i").map((i) => i.attributes("data-state") ?? "-");

describe("MorseUnderline", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("renders one symbol per Morse sign with its start time, hidden from assistive tech", async () => {
    media({});
    const w = await underline();
    const root = w.get(".c-morse-underline");
    expect(root.attributes("aria-hidden")).toBe("true");
    const marks = w.findAll(".c-morse-underline > i");
    expect(marks.map((i) => i.attributes("data-sym"))).toEqual([
      "dash",
      "dot",
      "dash",
      "dot",
      "dot",
      "dot",
      "dash",
      "dash",
      "dot",
      "dot",
    ]);
    expect(marks[3]!.attributes("data-gap")).toBe("letter");
    expect(marks[3]!.attributes("style")).toContain("--_dl: 1800ms");
    expect(root.attributes("style")).toContain("--_loop: 6150ms");
  });

  it("loops without reduced motion, not with it", async () => {
    media({});
    expect((await underline()).get(".c-morse-underline").attributes("data-loop")).toBe("");
    media({ [REDUCE]: true });
    expect((await underline()).get(".c-morse-underline").attributes("data-loop")).toBeUndefined();
  });

  it("shows the tooltip only where a pointer can hover", async () => {
    media({ [HOVER]: true });
    const tip = (await underline()).text();
    expect(tip).toContain("„Kiez“ in Morsezeichen");
    expect(tip).toContain(
      "Kurz und lang wie beim Funken. Beim Abspielen läuft’s im Takt der Aussprache mit.",
    );
    media({});
    expect((await underline()).text()).toBe("");
  });

  it("lists every letter with its bars in the tooltip", async () => {
    media({ [HOVER]: true });
    const w = await underline({ word: "Eß" });
    // after the heading: one bold letter per Morse letter; the tooltip bars follow the bar's symbols
    expect(
      w
        .findAll("b")
        .slice(1)
        .map((b) => b.text()),
    ).toEqual(["E", "S", "S"]);
    const bars = w
      .findAll("i")
      .filter((i) => !i.element.parentElement!.matches(".c-morse-underline"));
    expect(bars.map((i) => i.attributes("data-sym"))).toEqual([
      "dot",
      "dot",
      "dot",
      "dot",
      "dot",
      "dot",
      "dot",
    ]);
  });

  it("stops the loop and follows the playback while the audio plays (is-run)", async () => {
    media({});
    const w = await underline();
    expect(w.get(".c-morse-underline").attributes("data-state")).toBeUndefined();
    expect(states(w).every((s) => s === "-")).toBe(true);

    await w.setProps({ playing: true, progress: 0 });
    expect(w.get(".c-morse-underline").attributes("data-state")).toBe("run");
    expect(states(w)).toEqual(["now", "-", "-", "-", "-", "-", "-", "-", "-", "-"]);

    // 12 of 33 units: the first symbol of I starts at 12
    await w.setProps({ progress: 12 / 33 });
    expect(states(w)).toEqual(["on", "on", "on", "now", "-", "-", "-", "-", "-", "-"]);

    await w.setProps({ progress: 1 });
    expect(states(w).at(-1)).toBe("now");

    await w.setProps({ playing: false });
    expect(w.get(".c-morse-underline").attributes("data-state")).toBeUndefined();
    expect(states(w).every((s) => s === "-")).toBe(true);
  });

  it("hydrates the server HTML without a mismatch on a hover device with reduced motion", async () => {
    // Server pass: no matchMedia, like Node.
    const html = await renderToString(createSSRApp(MorseUnderline, { word: "Kiez" }));
    media({ [HOVER]: true, [REDUCE]: true });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const host = document.createElement("div");
    host.innerHTML = html;
    createSSRApp(MorseUnderline, { word: "Kiez" }).mount(host);
    await nextTick();
    expect(warn.mock.calls.flat().join(" ")).not.toMatch(/hydration/i);
    warn.mockRestore();
    // After mount the client values apply: tooltip on, loop off.
    expect(host.textContent).toContain("„Kiez“ in Morsezeichen");
    expect(host.querySelector(".c-morse-underline")!.hasAttribute("data-loop")).toBe(false);
  });
});
