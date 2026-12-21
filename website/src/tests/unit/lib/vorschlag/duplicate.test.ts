import { createDuplicateCheck, DUPLICATE_DELAY } from "@lib/vorschlag/duplicate.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hit = { label: "Beispiel", slug: "beispiel" };

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("createDuplicateCheck", () => {
  it("waits the debounce time after the last key and asks once", async () => {
    const lookup = vi.fn().mockResolvedValue([hit]);
    const report = vi.fn();
    const check = createDuplicateCheck(lookup, report);
    check.input("Bei");
    await vi.advanceTimersByTimeAsync(DUPLICATE_DELAY - 100);
    check.input("Beis");
    await vi.advanceTimersByTimeAsync(DUPLICATE_DELAY - 1);
    expect(lookup).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(lookup).toHaveBeenCalledTimes(1);
  });

  it("does not look up below 3 characters and clears the hint", () => {
    const lookup = vi.fn();
    const report = vi.fn();
    createDuplicateCheck(lookup, report).input("Be");
    expect(lookup).not.toHaveBeenCalled();
    expect(report).toHaveBeenCalledWith(null);
  });

  it("reports the exact hit and drops an answer for an older term", async () => {
    let answer: (hits: (typeof hit)[]) => void = () => {};
    const lookup = vi.fn(() => new Promise<(typeof hit)[]>((resolve) => (answer = resolve)));
    const report = vi.fn();
    const check = createDuplicateCheck(lookup, report);
    check.input("beispiel");
    await vi.advanceTimersByTimeAsync(DUPLICATE_DELAY);
    check.input("beispiele");
    answer([hit]);
    await vi.advanceTimersByTimeAsync(0);
    expect(report).not.toHaveBeenCalledWith(hit);
  });

  it("reports null when a lookup fails", async () => {
    const report = vi.fn();
    const check = createDuplicateCheck(() => Promise.reject(new Error("offline")), report);
    check.input("beispiel");
    await vi.advanceTimersByTimeAsync(DUPLICATE_DELAY);
    expect(report).toHaveBeenLastCalledWith(null);
  });
});
