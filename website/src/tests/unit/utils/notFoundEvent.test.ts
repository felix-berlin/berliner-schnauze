import { notFoundEventName } from "@utils/notFoundEvent.ts";
import { describe, expect, it } from "vitest";

const HOST = "berliner-schnauze.wtf";

describe("notFoundEventName", () => {
  it("marks a visit without referrer as direkt", () => {
    expect(notFoundEventName("/wort/x", "", HOST)).toBe("/wort/x <- direkt");
  });

  it("keeps only the path of an own referrer", () => {
    expect(notFoundEventName("/x", `https://${HOST}/magazin/y?a=1#b`, HOST)).toBe("/x <- /magazin/y");
  });

  it("never names a foreign referrer", () => {
    expect(notFoundEventName("/x", "https://google.com/search?q=kiez", HOST)).toBe("/x <- extern");
  });

  it("treats an unparsable referrer as extern", () => {
    expect(notFoundEventName("/x", "nicht eine url", HOST)).toBe("/x <- extern");
  });
});
