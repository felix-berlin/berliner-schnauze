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

  it("handles capitals, ẞ and an overlap inside a widened ß", () => {
    expect(highlightParts("STRASSE", "straße")).toEqual([{ mark: true, text: "STRASSE" }]);
    expect(highlightParts("Straße", "STRASSE")).toEqual([{ mark: true, text: "Straße" }]);
    expect(marked("Straẞe", "strasse")).toEqual(["Straẞe"]);
    // „stras“ ends inside the ß, „sse“ starts inside it: one mark over the whole letter, no doubled text
    const parts = highlightParts("Straße", "stras sse");
    expect(parts).toEqual([
      { mark: true, text: "Straß" },
      { mark: false, text: "e" },
    ]);
    expect(parts.map((p) => p.text).join("")).toBe("Straße");
  });

  it("keeps the offsets right after an İ, whose lowercase has two code units", () => {
    const parts = highlightParts("İstanbul", "stan");
    expect(parts.map((p) => p.text).join("")).toBe("İstanbul");
    expect(parts.filter((p) => p.mark).map((p) => p.text)).toEqual(["stan"]);
  });

  it("returns the right result after the query changes (compiled regex cache)", () => {
    expect(marked("Schrippe, Brötchen", "schrip")).toEqual(["Schrip"]);
    expect(marked("Schrippe, Brötchen", "schrip")).toEqual(["Schrip"]);
    expect(marked("Schrippe, Brötchen", "bröt")).toEqual(["Bröt"]);
    expect(marked("Schrippe, Brötchen", "ab")).toEqual([]);
    expect(marked("Schrippe, Brötchen", "schrip")).toEqual(["Schrip"]);
  });

  it("marks the same in the fast path and in the ß slow path", () => {
    // a trailing „ß“ or „İ“ forces the slow folding loop; the marks over the shared prefix must not change
    for (const [text, q] of [
      ["Schrippe und Brötchen", "schrip bröt"],
      ["Große Äpfel, ÄPFEL, äpfel", "äpfel"],
      ["Mit Ähnlichkeit", "ähn"],
    ] as const) {
      expect(marked(`${text} ß`, q)).toEqual(marked(text, q));
      expect(marked(`${text} İ`, q)).toEqual(marked(text, q));
    }
  });
});
