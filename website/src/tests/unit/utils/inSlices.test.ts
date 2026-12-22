import { inSlices } from "@utils/inSlices.ts";
import { afterEach, describe, expect, it, vi } from "vitest";

const items = Array.from({ length: 60 }, (_, i) => i);
const busy = () => {
  const end = performance.now() + 13;
  while (performance.now() < end);
};

describe("inSlices", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("visits every item once, in order", async () => {
    const seen: number[] = [];
    await inSlices(items, (batch) => seen.push(...batch));
    expect(seen).toEqual(items);
  });

  it("lets a timer run between slow batches", async () => {
    vi.stubGlobal("scheduler", undefined);
    let turns = 0;
    const timer = setInterval(() => turns++);
    await inSlices(items, busy);
    clearInterval(timer);
    expect(turns).toBeGreaterThan(0);
  });

  it("uses scheduler.yield where the browser has it", async () => {
    const yieldFn = vi.fn(async () => {});
    vi.stubGlobal("scheduler", { yield: yieldFn });
    await inSlices(items, busy);
    expect(yieldFn).toHaveBeenCalledTimes(3);
  });
});
