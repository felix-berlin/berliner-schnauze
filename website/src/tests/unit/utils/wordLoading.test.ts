// @vitest-environment jsdom
import {
  initWordLoading,
  SKELETON_DELAY_MS,
  SKELETON_MAX_VISIBLE_MS,
  SKELETON_MIN_VISIBLE_MS,
} from "@utils/wordLoading";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const navigate = (pathname: string, extra: object = {}) =>
  document.dispatchEvent(
    Object.assign(new Event("astro:before-preparation"), {
      to: new URL(pathname, "http://x"),
      ...extra,
    }),
  );
const swap = () => document.dispatchEvent(new Event("astro:after-swap"));
const layers = () => document.querySelectorAll(".c-word-skeleton-layer");
const skeleton = () => document.querySelector(".c-word-skeleton");
// The layer mounts after the delay, once the lazy Vue chunk is there.
const advance = async (ms: number) => {
  await vi.advanceTimersByTimeAsync(ms);
  await vi.dynamicImportSettled();
  await vi.advanceTimersByTimeAsync(0);
};

describe("word page loading skeleton", () => {
  // Listeners go on document once per module load, like in the layout.
  beforeAll(() => initWordLoading());
  beforeEach(() => vi.useFakeTimers());
  afterEach(async () => {
    await advance(SKELETON_MIN_VISIBLE_MS);
    swap();
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("appears only after 250 ms, is busy and announces once", async () => {
    navigate("/wort/anmachen");
    await advance(SKELETON_DELAY_MS - 1);
    expect(skeleton()).toBeNull();
    await advance(1);
    expect(skeleton()?.getAttribute("aria-busy")).toBe("true");
    expect(skeleton()?.querySelectorAll('[role="status"]')).toHaveLength(1);
  });

  it("keeps the real structure and uses sk placeholders for the data", async () => {
    navigate("/wort/anmachen");
    await advance(SKELETON_DELAY_MS);
    const headings = [...skeleton()!.querySelectorAll("h2")].map((h) => h.textContent);
    expect(headings).toContain("Sagste det noch?");
    expect(skeleton()?.querySelectorAll(".sk-morse")).toHaveLength(1);
    expect(skeleton()?.querySelector('[aria-disabled="true"]')?.textContent).toContain("Ergänzen");
  });

  it("a load that finishes in time never shows it", async () => {
    navigate("/wort/anmachen");
    await advance(100);
    swap();
    await advance(1000);
    expect(skeleton()).toBeNull();
  });

  it("stays at least 300 ms once shown, also after the swap", async () => {
    navigate("/wort/anmachen");
    await advance(SKELETON_DELAY_MS);
    await advance(100);
    swap();
    expect(layers()).toHaveLength(1);
    await advance(SKELETON_MIN_VISIBLE_MS - 100 - 1);
    expect(layers()).toHaveLength(1);
    await advance(1);
    expect(layers()).toHaveLength(0);
  });

  it("goes at once after the swap when it was shown long enough", async () => {
    navigate("/wort/anmachen");
    await advance(SKELETON_DELAY_MS + SKELETON_MIN_VISIBLE_MS);
    swap();
    expect(skeleton()).toBeNull();
  });

  it("a swap after the timer fired but before the chunk is in drops the layer", async () => {
    navigate("/wort/anmachen");
    vi.advanceTimersByTime(SKELETON_DELAY_MS);
    swap();
    await vi.dynamicImportSettled();
    await advance(0);
    expect(layers()).toHaveLength(0);
  });

  it("a newer navigation while the chunk loads wins: exactly one layer", async () => {
    navigate("/wort/a");
    vi.advanceTimersByTime(SKELETON_DELAY_MS);
    navigate("/wort/b");
    await vi.dynamicImportSettled();
    await advance(SKELETON_DELAY_MS);
    expect(layers()).toHaveLength(1);
  });

  it("a navigation during the minimum hold removes the held layer at once", async () => {
    navigate("/wort/anmachen");
    await advance(SKELETON_DELAY_MS + 100);
    swap();
    expect(layers()).toHaveLength(1);
    navigate("/magazin");
    expect(layers()).toHaveLength(0);
    await advance(SKELETON_MIN_VISIBLE_MS);
    expect(layers()).toHaveLength(0);
  });

  it("a layer nothing removes goes after the maximum", async () => {
    navigate("/wort/anmachen");
    await advance(SKELETON_DELAY_MS);
    expect(layers()).toHaveLength(1);
    await advance(SKELETON_MAX_VISIBLE_MS);
    expect(layers()).toHaveLength(0);
  });

  it("ignores other pages and form submits", async () => {
    navigate("/magazin");
    navigate("/wort/anmachen", { formData: new FormData() });
    await advance(SKELETON_DELAY_MS * 2);
    expect(skeleton()).toBeNull();
  });

  it("a second init replaces the first (one skeleton, not two) and the cleanup removes the listeners", async () => {
    initWordLoading();
    const stop = initWordLoading();
    navigate("/wort/anmachen");
    await advance(SKELETON_DELAY_MS);
    expect(document.querySelectorAll(".c-word-skeleton")).toHaveLength(1);
    stop();
    expect(skeleton()).toBeNull();
    navigate("/wort/anmachen");
    await advance(SKELETON_DELAY_MS * 2);
    expect(skeleton()).toBeNull();
    initWordLoading();
  });
});
