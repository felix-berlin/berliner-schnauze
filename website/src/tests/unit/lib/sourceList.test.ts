import { sourceItems, sourceLabel } from "@lib/sourceList.ts";
import { describe, expect, it } from "vitest";

// Invented data only.
describe("sourceItems", () => {
  it("keeps text, link or both, trimmed, and drops blank entries", () => {
    expect(
      sourceItems([
        { text: " Book ", url: " https://example.test/a " },
        { text: "Only text" },
        { url: "https://example.test/b" },
        { text: " ", url: "" },
        {},
      ]),
    ).toEqual([
      { text: "Book", url: "https://example.test/a" },
      { text: "Only text" },
      { url: "https://example.test/b" },
    ]);
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,x",
    "ftp://example.test/x",
    "/relative",
    "not a url",
  ])("never lets %s become a link: the text stays, a link-only entry goes", (url) => {
    expect(sourceItems([{ text: "Book", url }])).toEqual([{ text: "Book" }]);
    expect(sourceItems([{ url }])).toEqual([]);
  });

  it("falls back to the old single source only while there are no sources", () => {
    expect(sourceItems(undefined, " Old Book ")).toEqual([{ text: "Old Book" }]);
    expect(sourceItems([], "Old Book")).toEqual([{ text: "Old Book" }]);
    expect(sourceItems([{ text: "New" }], "Old Book")).toEqual([{ text: "New" }]);
    expect(sourceItems(null, "  ")).toEqual([]);
  });
});

describe("sourceLabel", () => {
  it("shows the text, or the host of a link-only entry", () => {
    expect(sourceLabel({ text: "Book", url: "https://example.test/a" })).toBe("Book");
    expect(sourceLabel({ url: "https://example.test/a" })).toBe("example.test");
  });
});
