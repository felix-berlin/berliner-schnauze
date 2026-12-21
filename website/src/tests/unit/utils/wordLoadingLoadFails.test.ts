// @vitest-environment jsdom
import { initWordLoading, SKELETON_DELAY_MS } from "@utils/wordLoading";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { reportError } = vi.hoisted(() => ({ reportError: vi.fn() }));
vi.mock("@utils/reportError", () => ({ reportError }));
vi.mock("@components/word/WordSkeleton.vue", () => {
  throw new Error("stale chunk");
});

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it("reports a placeholder chunk that fails to load and shows no layer", async () => {
  const stop = initWordLoading();
  document.dispatchEvent(
    Object.assign(new Event("astro:before-preparation"), { to: new URL("/wort/a", "http://x") }),
  );
  await vi.advanceTimersByTimeAsync(SKELETON_DELAY_MS);
  await vi.dynamicImportSettled();
  await vi.advanceTimersByTimeAsync(0);
  expect(reportError).toHaveBeenCalledWith(
    expect.any(Error),
    "Word loading placeholder failed to load",
  );
  expect(document.querySelector(".c-word-skeleton-layer")).toBeNull();
  stop();
});
