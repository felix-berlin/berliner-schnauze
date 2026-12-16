import { initWordLinkTracking, watchWordLinkTracking } from "@components/word/linkTracking.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@utils/analytics", () => ({ trackEvent }));

const page = (inner: string) => {
  document.body.innerHTML = `<article class="o-word-v18">${inner}</article>`;
};
const click = (selector: string) =>
  document
    .querySelector(selector)!
    .dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
// jsdom would try to navigate: keep the click, drop the default.
const noNavigation = (e: Event) => e.preventDefault();

beforeEach(() => {
  trackEvent.mockClear();
  document.addEventListener("click", noNavigation);
});
afterEach(() => {
  document.removeEventListener("click", noNavigation);
  document.body.innerHTML = "";
});

describe("word link tracking", () => {
  it("names the section of the clicked word link", () => {
    page(`<section data-section="verwandt"><a href="/wort/kiez"><span>Kiez</span></a></section>`);
    const stop = initWordLinkTracking();
    click("span");
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Word", "Internal link", "verwandt");
    stop();
  });

  it("falls back to andere outside a named section", () => {
    page(`<a href="/wort/kiez">Kiez</a>`);
    const stop = initWordLinkTracking();
    click("a");
    expect(trackEvent).toHaveBeenCalledWith("Word", "Internal link", "andere");
    stop();
  });

  it("ignores links that do not lead to a word", () => {
    page(
      `<a class="m" href="/magazin/x">M</a><a class="e" href="https://example.org/wort/x">E</a>`,
    );
    const stop = initWordLinkTracking();
    click("a.m");
    click("a.e");
    expect(trackEvent).not.toHaveBeenCalled();
    stop();
  });

  it("does nothing on a page that is not a word page", () => {
    document.body.innerHTML = `<main><a href="/wort/kiez">Kiez</a></main>`;
    const stop = initWordLinkTracking();
    click("a");
    expect(trackEvent).not.toHaveBeenCalled();
    stop();
  });

  it("the cleanup removes the listener", () => {
    page(`<a href="/wort/kiez">Kiez</a>`);
    initWordLinkTracking()();
    click("a");
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it("sends once after a second page load", () => {
    page(`<a href="/wort/kiez">Kiez</a>`);
    const remove = watchWordLinkTracking();
    document.dispatchEvent(new Event("astro:page-load"));
    document.dispatchEvent(new Event("astro:before-swap"));
    document.dispatchEvent(new Event("astro:page-load"));
    click("a");
    expect(trackEvent).toHaveBeenCalledTimes(1);
    remove();
  });
});
