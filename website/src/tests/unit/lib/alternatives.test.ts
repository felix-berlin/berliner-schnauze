import { alternativeLines, buildAlternatives, foundVia } from "@lib/alternatives.ts";
import { describe, expect, it } from "vitest";

// Invented data only.
const refs = [
  { berlinerisch: "Testwort", id: 1, slug: "testwort" },
  { berlinerisch: "Testwart", id: 2, slug: "testwart" },
  { berlinerisch: "Kurz", id: 3, slug: "kurz" },
];
const own = { berlinerisch: "Testwort", slug: "testwort" };

describe("buildAlternatives", () => {
  it("returns nothing for no or empty rows", () => {
    expect(buildAlternatives(undefined, refs, own)).toEqual([]);
    expect(
      buildAlternatives([{ alternativeWord: " " }, { alternativeWord: null }], refs, own),
    ).toEqual([]);
  });

  it("groups by kind in the fixed order and keeps null last", () => {
    const groups = buildAlternatives(
      [
        { alternativeWord: "Alt", kind: null },
        { alternativeWord: "Familie", kind: "family" },
        { alternativeWord: "Kurz", kind: "short" },
        { alternativeWord: "Schreib", kind: "spelling" },
        { alternativeWord: "Schreib2", kind: "spelling" },
      ],
      refs,
      own,
    );
    expect(groups.map((g) => [g.kind, g.words.map((w) => w.label)])).toEqual([
      ["spelling", ["Schreib", "Schreib2"]],
      ["short", ["Kurz"]],
      ["family", ["Familie"]],
      [null, ["Alt"]],
    ]);
  });

  it("links a word only when it has its own entry and is not the page's own lemma", () => {
    const [g] = buildAlternatives(
      [
        { alternativeWord: "testwart", kind: "spelling" },
        { alternativeWord: "Nirgends", kind: "spelling" },
        { alternativeWord: "Testwort", kind: "spelling" },
      ],
      refs,
      own,
    );
    expect(g!.words).toEqual([
      { label: "testwart", url: "/wort/testwart" },
      { label: "Nirgends" },
      { label: "Testwort" },
    ]);
  });

  it("lists a repeated word once", () => {
    const [g] = buildAlternatives(
      [
        { alternativeWord: "Doppelt", kind: "short" },
        { alternativeWord: "doppelt", kind: "short" },
      ],
      refs,
      own,
    );
    expect(g!.words).toHaveLength(1);
  });
});

describe("alternativeLines", () => {
  it("labels each kind and the entries without a kind", () => {
    const w = [{ label: "A" }, { label: "B" }];
    expect(
      alternativeLines([
        { kind: "spelling", words: w },
        { kind: "short", words: w },
        { kind: "family", words: w },
        { kind: null, words: w },
      ]).map((l) => l.label),
    ).toEqual(["Auch geschrieben", "Kurzform", "Wortfamilie", "Auch:"]);
  });
});

describe("foundVia", () => {
  const entry = (
    alternatives: { kind: "family" | "short" | "spelling" | null; word: string }[],
  ) => ({
    alternatives,
    wordProperties: { berlinerisch: "Cislaweng" },
  });

  it("names the alternative word a hit was found through, not when the lemma matches", () => {
    const e = entry([{ kind: "spelling", word: "Schisslaweng" }]);
    expect(foundVia(e, "schiss")).toEqual({
      label: "Gefunden über die Schreibweise",
      word: "Schisslaweng",
    });
    expect(foundVia(e, "cisla")).toBeUndefined();
  });

  it("uses the colon for the family label, the plain label without a kind, and nothing without a match", () => {
    expect(foundVia(entry([{ kind: "family", word: "Bummler" }]), "bumm")?.label).toBe(
      "Gefunden über die Wortfamilie:",
    );
    expect(foundVia(entry([{ kind: "short", word: "Buller" }]), "buller")?.label).toBe(
      "Gefunden über die Kurzform",
    );
    expect(foundVia(entry([{ kind: null, word: "Alt" }]), "alt")?.label).toBe("Gefunden über");
    expect(foundVia(entry([]), "alt")).toBeUndefined();
    expect(foundVia({ wordProperties: { berlinerisch: "X" } }, "alt")).toBeUndefined();
  });
});
