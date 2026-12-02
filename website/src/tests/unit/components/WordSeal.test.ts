import WordSeal from "@components/WordSeal.vue";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { createToastNotify, reportError } = vi.hoisted(() => ({
  createToastNotify: vi.fn(),
  reportError: vi.fn(),
}));
vi.mock("@stores/toastNotify.ts", () => ({ createToastNotify }));
vi.mock("@utils/reportError.ts", () => ({ reportError }));

const seal = (props: Partial<InstanceType<typeof WordSeal>["$props"]> = {}) =>
  mount(WordSeal, { props: { audioUrl: "/kiez.mp3", word: "Kiez", ...props } });

const lastProgress = (w: ReturnType<typeof seal>) => w.emitted("progress")?.at(-1)?.[0];

describe("WordSeal", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("is a plain play button: no Morse ring, no initial", () => {
    const w = seal();
    expect(w.findAll("button")).toHaveLength(1);
    expect(w.find("i").exists()).toBe(false);
    expect(w.text()).toBe("");
  });

  it("renders nothing without audio", () => {
    expect(seal({ audioUrl: undefined }).html()).toBe("<!--v-if-->");
  });

  it("loads the audio only on click", () => {
    expect(seal().find("audio").attributes("preload")).toBe("none");
  });

  it("toggles the button label and emits play and end", async () => {
    const w = seal();
    const button = w.get("button");
    expect(button.attributes("aria-label")).toBe("Kiez anhören");
    await button.trigger("click");
    await flushPromises();
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    expect(button.attributes("aria-label")).toBe("Anhalten");
    expect(w.emitted("play")).toHaveLength(1);
    await button.trigger("click");
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    expect(button.attributes("aria-label")).toBe("Kiez anhören");
    expect(w.emitted("end")).toHaveLength(1);
  });

  it("stays quiet when a pause cuts the load off", async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(
      new DOMException("interrupted", "AbortError"),
    );
    const w = seal();
    await w.get("button").trigger("click");
    await flushPromises();
    expect(reportError).not.toHaveBeenCalled();
    expect(createToastNotify).not.toHaveBeenCalled();
    expect(w.get("button").attributes("aria-label")).toBe("Kiez anhören");
  });

  it("reports a broken file, tells the visitor and returns to rest", async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(new Error("decode"));
    const w = seal();
    await w.get("button").trigger("click");
    await flushPromises();
    expect(reportError).toHaveBeenCalledWith(
      expect.objectContaining({ message: "[seal] playback failed: /kiez.mp3" }),
    );
    expect(createToastNotify).toHaveBeenCalledWith(expect.objectContaining({ status: "error" }));
    expect(w.get("button").attributes("aria-label")).toBe("Kiez anhören");
    expect(w.emitted("end")).toHaveLength(1);
  });

  it("reports progress only once playback starts, not on the click", async () => {
    let start!: () => void;
    vi.mocked(HTMLMediaElement.prototype.play).mockReturnValue(
      new Promise<void>((resolve) => (start = resolve)),
    );
    const w = seal();
    await w.get("button").trigger("click");
    // slow connection: the file is still loading
    await vi.advanceTimersByTimeAsync(1000);
    expect(w.emitted("progress")).toBeUndefined();
    start();
    await flushPromises();
    await vi.advanceTimersByTimeAsync(50);
    expect(w.emitted("progress")).toBeUndefined(); // duration unknown: the underline keeps looping
  });

  it("reports the playback position as a share of the duration", async () => {
    const w = seal();
    const audio = w.get("audio").element as HTMLAudioElement;
    Object.defineProperty(audio, "duration", { configurable: true, value: 2 });
    Object.defineProperty(audio, "currentTime", { configurable: true, value: 0.5 });
    await w.get("button").trigger("click");
    await flushPromises();
    await vi.advanceTimersByTimeAsync(50);
    expect(lastProgress(w)).toBe(0.25);
  });

  it("stops reporting when the audio ends", async () => {
    const w = seal();
    await w.get("button").trigger("click");
    await flushPromises();
    await w.get("audio").trigger("ended");
    const count = w.emitted("progress")?.length ?? 0;
    await vi.advanceTimersByTimeAsync(200);
    expect(w.emitted("progress")?.length ?? 0).toBe(count);
    expect(w.get("button").attributes("aria-label")).toBe("Kiez anhören");
    expect(w.emitted("end")).toHaveLength(1);
  });

  it("stops when the audio is paused outside the play button", async () => {
    const w = seal();
    await w.get("button").trigger("click");
    await flushPromises();
    await w.get("audio").trigger("pause");
    const count = w.emitted("progress")?.length ?? 0;
    await vi.advanceTimersByTimeAsync(200);
    expect(w.emitted("progress")?.length ?? 0).toBe(count);
    expect(w.get("button").attributes("aria-label")).toBe("Kiez anhören");
    expect(w.emitted("end")).toHaveLength(1);
  });

  it("reports a media error after playback started and returns to rest", async () => {
    const w = seal();
    await w.get("button").trigger("click");
    await flushPromises();
    await w.get("audio").trigger("error");
    expect(reportError).toHaveBeenCalledWith(
      expect.objectContaining({ message: "[seal] audio error: /kiez.mp3" }),
    );
    expect(createToastNotify).toHaveBeenCalledWith(expect.objectContaining({ status: "error" }));
    expect(w.get("button").attributes("aria-label")).toBe("Kiez anhören");
    expect(w.emitted("end")).toHaveLength(1);
  });
});
