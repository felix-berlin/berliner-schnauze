// @vitest-environment jsdom
import { notFoundEventName, trackNotFound } from "@utils/notFoundEvent.ts";
import { describe, expect, it, vi } from "vitest";

const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@utils/analytics", () => ({ trackEvent }));

const HOST = "berliner-schnauze.wtf";

describe("notFoundEventName", () => {
  it("marks a visit without referrer as direkt", () => {
    expect(notFoundEventName("/wort/x", "", HOST)).toBe("/wort/x <- direkt");
  });

  it("keeps only the path of an own referrer", () => {
    expect(notFoundEventName("/x", `https://${HOST}/magazin/y?a=1#b`, HOST)).toBe(
      "/x <- /magazin/y",
    );
  });

  it("never names a foreign referrer", () => {
    expect(notFoundEventName("/x", "https://google.com/search?q=kiez", HOST)).toBe("/x <- extern");
  });

  it("treats an unparsable referrer as extern", () => {
    expect(notFoundEventName("/x", "nicht eine url", HOST)).toBe("/x <- extern");
  });
});

describe("trackNotFound", () => {
  it("sends one Error 404 event for the current page", () => {
    history.replaceState(null, "", "/gibtsnicht");
    trackNotFound();
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Error", "404", "/gibtsnicht <- direkt");
  });
});
