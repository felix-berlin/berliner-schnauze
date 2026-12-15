import { metaTail, overviewState, plateKeyword, postWords } from "@lib/magazin.ts";
import { fetchWordBySlug } from "@services/payload/words.ts";
import { describe, expect, it, vi } from "vitest";

vi.mock("@services/payload/words.ts", () => ({
  fetchWordBySlug: vi.fn(),
  translationTexts: (word: { translations?: string[] }) => word.translations ?? [],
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
    expect(metaTail(7, 0)).toBe("7 Minuten");
  });
});

describe("plateKeyword (SPEC C, H)", () => {
  it("takes the first word of the post, else the first word of the title", () => {
    expect(plateKeyword({ title: "Ein Titel" }, [{ slug: "kiez", word: "Kiez" }])).toBe("Kiez");
    expect(plateKeyword({ title: "Testtitel: mit Zusatz" }, [])).toBe("Testtitel");
  });
});

describe("postWords", () => {
  it("keeps the order, drops missing words with a warning and leaves out an empty translation", async () => {
    const words: Record<string, object> = {
      eins: { berlinerisch: "Testwort Eins", slug: "eins", translations: ["Probe"] },
      zwei: { berlinerisch: "Testwort Zwei", slug: "zwei" },
    };
    vi.mocked(fetchWordBySlug).mockImplementation(async (slug) => (words[slug] ?? null) as never);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(await postWords(["zwei", "weg", "eins"])).toEqual([
      { slug: "zwei", word: "Testwort Zwei" },
      { slug: "eins", translation: "Probe", word: "Testwort Eins" },
    ]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("weg"));
    warn.mockRestore();
  });
});
