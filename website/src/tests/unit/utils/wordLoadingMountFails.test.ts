// @vitest-environment jsdom
import { initWordLoading, SKELETON_DELAY_MS } from "@utils/wordLoading";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { reportError } = vi.hoisted(() => ({ reportError: vi.fn() }));
vi.mock("@utils/reportError", () => ({ reportError }));
vi.mock("vue", async (importOriginal) => ({
  ...(await importOriginal<typeof import("vue")>()),
  createApp: () => ({
    mount: () => {
      throw new Error("mount failed");
    },
    unmount: () => {},
  }),
}));

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it("reports a placeholder that fails to mount and leaves no layer", async () => {
  const stop = initWordLoading();
  document.dispatchEvent(
    Object.assign(new Event("astro:before-preparation"), { to: new URL("/wort/a", "http://x") }),
  );
  await vi.advanceTimersByTimeAsync(SKELETON_DELAY_MS);
  await vi.dynamicImportSettled();
  await vi.advanceTimersByTimeAsync(0);
  expect(reportError).toHaveBeenCalledWith(
    expect.any(Error),
    "Word loading placeholder failed to mount",
  );
  expect(document.querySelector(".c-word-skeleton-layer")).toBeNull();
  stop();
});
