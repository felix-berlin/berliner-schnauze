// @vitest-environment jsdom
import { notFoundEventName, watchNotFound } from "@utils/notFoundEvent.ts";
import { afterEach, describe, expect, it, vi } from "vitest";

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

describe("watchNotFound", () => {
  let stop: (() => void) | undefined;
  afterEach(() => {
    stop?.();
    trackEvent.mockClear();
    document.body.innerHTML = "";
  });
  const load = (path: string, notFound = false) => {
    history.replaceState(null, "", path);
    document.body.innerHTML = notFound ? "<section data-not-found></section>" : "<main></main>";
    document.dispatchEvent(new Event("astro:page-load"));
  };

  it("names the referrer on the first load of the tab", () => {
    stop = watchNotFound();
    load("/gibtsnicht", true);
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Error", "404", "/gibtsnicht <- direkt");
  });

  it("names the previous page after a client-side navigation", () => {
    stop = watchNotFound();
    load("/wort/kiez");
    load("/kaputt", true);
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Error", "404", "/kaputt <- /wort/kiez");
  });

  it("sends nothing on other pages", () => {
    stop = watchNotFound();
    load("/wort/kiez");
    load("/magazin");
    expect(trackEvent).not.toHaveBeenCalled();
  });
});
