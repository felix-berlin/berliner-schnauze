import { newSourceRow, rowError, sourcesError, sourcesPayload } from "@lib/sources.ts";
import { describe, expect, it } from "vitest";

const row = (text: string, url: string) => ({ ...newSourceRow(), text, url });

describe("sourcesPayload", () => {
  it("trims, drops blank rows and omits a blank half, without the row id", () => {
    expect(
      sourcesPayload([
        row(" Book ", ""),
        row("", " https://example.test/a "),
        row("  ", " "),
        row("Both", "https://example.test/b"),
      ]),
    ).toEqual([
      { text: "Book" },
      { url: "https://example.test/a" },
      { text: "Both", url: "https://example.test/b" },
    ]);
  });
});

describe("rowError and sourcesError", () => {
  it("accepts blank rows, text only, a link only and both", () => {
    expect(
      sourcesError([row("", ""), row("Book", ""), row("", "https://example.test")]),
    ).toBeNull();
  });

  it.each(["javascript:alert(1)", "example.test", "ftp://example.test"])(
    "refuses the link %s",
    (url) => {
      expect(rowError(row("Book", url))).toContain("http");
      expect(sourcesError([row("", ""), row("", url)])).toContain("http");
    },
  );

  it("gives each row its new id", () => {
    expect(newSourceRow().id).not.toBe(newSourceRow().id);
  });
});
