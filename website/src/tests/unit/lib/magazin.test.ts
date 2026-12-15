import { metaTail, overviewState, plateKeyword } from "@lib/magazin.ts";
import { describe, expect, it, vi } from "vitest";

vi.mock("@services/payload/words.ts", () => ({
  fetchWordBySlug: vi.fn(),
  translationTexts: vi.fn(() => []),
}));

describe("overviewState (SPEC D)", () => {
  it.each([
    [0, "leer"],
    [1, "eins"],
    [2, "viele"],
    [15, "viele"],
  ])("%i posts: %s", (count, state) => {
    expect(overviewState(count)).toBe(state);
  });
});

describe("metaTail", () => {
  it("joins minutes and sources with commas, no middle dot", () => {
    expect(metaTail(7, 13)).toBe("7 Minuten, 13 Quellen");
    expect(metaTail(1, 1)).toBe("1 Minute, 1 Quelle");
    expect(metaTail(5)).toBe("5 Minuten");
  });
});

describe("plateKeyword (SPEC C, H)", () => {
  it("takes the first word of the post, else the first word of the title", () => {
    expect(plateKeyword({ title: "Ein Titel" }, [{ slug: "kiez", word: "Kiez" }])).toBe("Kiez");
    expect(plateKeyword({ title: "Jwd: weit draußen" }, [])).toBe("Jwd");
  });
});
