import { decompositionRow, formKlangRows } from "@lib/wordAnalysis.ts";
import { describe, expect, it } from "vitest";

// Invented data only.
const known =
  (urls: Record<string, string> = {}) =>
  (p: string) => ({
    ...(urls[p] && { url: urls[p] }),
  });

describe("decompositionRow", () => {
  it("builds the row for two known parts and capitalizes a noun", () => {
    expect(decompositionRow(["einheit", "wippe"], known({ wippe: "/wort/wippe" }), true)).toEqual({
      label: "Zusammengesetzt aus",
      parts: [{ text: "Einheit" }, { text: "Wippe", url: "/wort/wippe" }],
    });
  });

  it("leaves the parts as they are for any other word class", () => {
    expect(
      decompositionRow(["einheit", "wippe"], known(), false)?.parts.map((p) => p.text),
    ).toEqual(["einheit", "wippe"]);
  });

  it("drops the row for fewer than two parts", () => {
    expect(decompositionRow([], known(), true)).toBeNull();
    expect(decompositionRow(["einheit"], known(), true)).toBeNull();
  });

  it("drops the row when a part has fewer than 3 letters", () => {
    expect(decompositionRow(["ei", "wippe"], known(), true)).toBeNull();
  });

  it("drops the row when a part is not a known word", () => {
    expect(decompositionRow(["kra", "kehl"], (p) => (p === "kehl" ? {} : null), true)).toBeNull();
    expect(decompositionRow(["einheit", "xyz"], (p) => (p === "xyz" ? null : {}), true)).toBeNull();
  });
});

describe("formKlangRows with a decomposition", () => {
  it("adds the row with the parts and keeps the section alive on its own", () => {
    const rows = formKlangRows({
      decomposition: [{ text: "Einheit" }, { text: "Wippe", url: "/wort/wippe" }],
      grammar: {},
      rhymes: [],
    });
    expect(rows).toEqual([
      {
        label: "Zusammengesetzt aus",
        parts: [{ text: "Einheit" }, { text: "Wippe", url: "/wort/wippe" }],
      },
    ]);
  });
});
