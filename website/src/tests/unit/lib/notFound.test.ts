import { describe, expect, it } from "vitest";

import { missingWord, shownPath } from "@/lib/notFound";

describe("shownPath", () => {
  it("decodes, keeps broken encoding as it is and cuts after 60 characters", () => {
    expect(shownPath("/wort/%C3%84rger")).toBe("/wort/Ärger");
    expect(shownPath("/a%E0%A4%A")).toBe("/a%E0%A4%A");
    expect(shownPath(`/${"a".repeat(80)}`)).toBe(`/${"a".repeat(59)}…`);
  });
});

describe("missingWord", () => {
  it("reads the word of /wort/<slug> only", () => {
    expect(missingWord("/wort/kohl-damf")).toEqual({ full: "kohl damf", short: "kohl damf" });
    expect(missingWord("/wort/%3Cscript%3E%22")).toEqual({
      full: '<script>"',
      short: '<script>"',
    });
    expect(missingWord(`/wort/${"a".repeat(40)}`)?.short).toBe(`${"a".repeat(30)}…`);
    for (const path of ["/wort", "/wort/a/b", "/themen/x", "/nope"])
      expect(missingWord(path)).toBeUndefined();
  });
});
