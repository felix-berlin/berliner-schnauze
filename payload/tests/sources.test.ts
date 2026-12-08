import { describe, expect, it } from "vitest";

import { isHttpUrl, SOURCE_NEEDS_ONE, SOURCE_URL_INVALID, sourceError } from "../src/lib/sources";

describe("isHttpUrl", () => {
  it.each(["http://example.test", "HTTPS://EXAMPLE.TEST/a?b=c#d", "https://example.test/a?b=c#d"])(
    "accepts %s",
    (url) => {
      expect(isHttpUrl(url)).toBe(true);
    },
  );

  it.each([
    "javascript:alert(1)",
    "data:text/html,x",
    "ftp://example.test",
    "example.test",
    "/a",
    "",
  ])("refuses %j", (url) => {
    expect(isHttpUrl(url)).toBe(false);
  });
});

describe("sourceError", () => {
  it("accepts text only, a link only and both", () => {
    expect(sourceError({ text: "Book" })).toBeNull();
    expect(sourceError({ url: "https://example.test" })).toBeNull();
    expect(sourceError({ text: "Book", url: "https://example.test" })).toBeNull();
  });

  it("needs at least one of them, blanks and null count as unset", () => {
    for (const entry of [{}, { text: " ", url: "" }, { text: null, url: null }, null, undefined]) {
      expect(sourceError(entry)).toBe(SOURCE_NEEDS_ONE);
    }
  });

  it("refuses a link that is not http(s), also next to a text", () => {
    expect(sourceError({ text: "Book", url: "javascript:alert(1)" })).toBe(SOURCE_URL_INVALID);
  });
});
