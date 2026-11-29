import { highlightParts } from "@lib/search/highlight";
import { describe, expect, it } from "vitest";

const marked = (text: string, q: string) =>
  highlightParts(text, q)
    .filter((p) => p.mark)
    .map((p) => p.text);

describe("highlightParts", () => {
  it("highlight under 3 chars", () => {
    expect(highlightParts("Schrippe", "ab")).toEqual([{ mark: false, text: "Schrippe" }]);
    expect(marked("Schrippe, Brötchen", "Schrip bröt")).toEqual(["Schrip", "Bröt"]);
    expect(marked("Brötchen", "brötchen")).toEqual(["Brötchen"]);
  });

  it("handles blank and regex characters", () => {
    expect(highlightParts("a.b", "  ")).toEqual([{ mark: false, text: "a.b" }]);
    expect(marked("a.b", "(.*)")).toEqual([]);
  });

  it("folds ß and ss in both directions and marks the whole letter", () => {
    expect(marked("Straße", "strasse")).toEqual(["Straße"]);
    expect(marked("Straße", "strass")).toEqual(["Straß"]);
    expect(marked("Straße", "stra")).toEqual(["Stra"]);
    expect(marked("Strasse", "straße")).toEqual(["Strasse"]);
    expect(marked("Die Straße der Strasse", "strasse")).toEqual(["Straße", "Strasse"]);
    expect(highlightParts("Straße", "strasse")).toEqual([{ mark: true, text: "Straße" }]);
    expect(highlightParts("Große Straße", "straße")).toEqual([
      { mark: false, text: "Große " },
      { mark: true, text: "Straße" },
    ]);
  });

  it("keeps the text intact around marks", () => {
    const parts = highlightParts("Abbeißen, aber Bröt-chen", "abbeissen bröt");
    expect(parts.map((p) => p.text).join("")).toBe("Abbeißen, aber Bröt-chen");
    expect(parts.filter((p) => p.mark).map((p) => p.text)).toEqual(["Abbeißen", "Bröt"]);
  });
});
