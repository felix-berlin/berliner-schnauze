import { gapItems, tocItems } from "@lib/wordToc.ts";
import { describe, expect, it } from "vitest";

const model = (over: Record<string, unknown> = {}) =>
  ({
    facts: [{ html: "x", kind: "herkunft" }],
    grammar: {},
    related: [],
    rhymes: [],
    stories: { items: [], total: 0 },
    stress: "erste Silbe",
    word: { berlinerisch: "Testwort", examples: [] },
    ...over,
  }) as unknown as Parameters<typeof tocItems>[0];

describe("tocItems", () => {
  it("returns the 7 entries of the spec in order, empty sections marked missing", () => {
    expect(tocItems(model())).toEqual([
      { id: "bedeutung", label: "Bedeutung" },
      { id: "beispiele", label: "Beispiele", missing: true },
      { id: "sagste", label: "Sagste det noch?" },
      { id: "jeschichten", label: "Jeschichten", missing: true },
      { id: "wissenswertes", label: "Wissenswertes" },
      { id: "verwandt", label: "Verwandte Wörter", missing: true },
      { id: "analyse", label: "Analyse" },
    ]);
  });

  it("drops Analyse when Form und Klang has no rows, marks Wissenswertes without facts", () => {
    const items = tocItems(model({ facts: [], stress: undefined }));
    expect(items.map((i) => i.id)).not.toContain("analyse");
    expect(items.find((i) => i.id === "wissenswertes")).toHaveProperty("missing", true);
  });

  it("leaves out the poll and the Jeschichten of a draft", () => {
    expect(tocItems(model(), true).map((i) => i.id)).toEqual([
      "bedeutung",
      "beispiele",
      "wissenswertes",
      "verwandt",
      "analyse",
    ]);
  });

  it("adds a count for examples, stories and related words when greater than 0", () => {
    const items = tocItems(
      model({
        related: [{ label: "a" }, { label: "b" }, { label: "c" }, { label: "d" }],
        stories: { items: [], total: 4 },
        word: { examples: [{ example: "Satz" }, { example: "Satz 2" }, { example: "" }] },
      }),
    );
    expect(items.map((i) => i.count)).toEqual([
      undefined,
      2,
      undefined,
      4,
      undefined,
      4,
      undefined,
    ]);
    expect(items[1]).toHaveProperty("count", 2);
    expect(items[0]).not.toHaveProperty("count");
  });
});

describe("gapItems", () => {
  it("lists every empty section with a form and the image entry without one", () => {
    const gaps = gapItems({ ...model({ facts: [] }), images: 0 });
    expect(gaps.map((g) => [g.title, g.contribute])).toEqual([
      ["Beispiel ergänzen", "example"],
      ["Wissenswertes ergänzen", "fact"],
      ["Wort verknüpfen", "related"],
      ["Bild hinzufügen", undefined],
    ]);
    expect(gaps[0]?.text).toBe("Noch keen Satz, in dem „Testwort“ vorkommt");
    // No invented explanation for the image entry (SPEC has none).
    expect(gaps[3]).not.toHaveProperty("text");
  });

  it("is empty for a full word", () => {
    const full = model({
      related: [{ label: "a" }],
      word: { berlinerisch: "Testwort", examples: [{ example: "Satz" }] },
    });
    expect(gapItems({ ...full, images: 1 })).toEqual([]);
  });
});
