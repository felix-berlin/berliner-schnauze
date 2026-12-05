import { moreMeaningsLabel, splitMeanings } from "@utils/wordMeanings";
import { describe, expect, it } from "vitest";

const make = (n: number) => Array.from({ length: n }, (_, i) => `Bedeutung ${i + 1}`);

describe("splitMeanings", () => {
  it("keeps one meaning visible", () => {
    expect(splitMeanings(make(1))).toEqual({ hidden: [], visible: make(1) });
  });

  it("shows up to 6 meanings completely (v23 SPEC B)", () => {
    expect(splitMeanings(make(6))).toEqual({ hidden: [], visible: make(6) });
  });

  it("shows the first 5 and hides the rest from 7 on", () => {
    const { hidden, visible } = splitMeanings(make(7));
    expect(visible).toEqual(make(7).slice(0, 5));
    expect(hidden).toEqual(make(7).slice(5));
  });
});

describe("moreMeaningsLabel", () => {
  it("counts the further meanings of a card", () => {
    expect(moreMeaningsLabel(1)).toBe("und 1 weitere Bedeutung");
    expect(moreMeaningsLabel(3)).toBe("und 3 weitere Bedeutungen");
  });
});
