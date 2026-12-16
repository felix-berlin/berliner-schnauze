// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { initScrollSpy, stopSpy } = vi.hoisted(() => {
  const stopSpy = vi.fn();
  return { initScrollSpy: vi.fn(() => stopSpy), stopSpy };
});
vi.mock("@utils/scrollSpy", () => ({ initScrollSpy }));
const { initWordPreview, stopWordPreview } = vi.hoisted(() => ({
  initWordPreview: vi.fn(),
  stopWordPreview: vi.fn(),
}));
vi.mock("@utils/wordPreview.ts", () => ({ initWordPreview, stopWordPreview }));
const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@utils/analytics", () => ({ trackEvent }));

/** jsdom has no IntersectionObserver: a fake that hands its callback to the test. */
class FakeObserver {
  static all: FakeObserver[] = [];
  observed: Element[] = [];
  disconnected = false;
  constructor(readonly callback: (entries: { isIntersecting: boolean }[]) => void) {
    FakeObserver.all.push(this);
  }
  observe(el: Element) {
    this.observed.push(el);
  }
  disconnect() {
    this.disconnected = true;
  }
  fire(isIntersecting = true) {
    if (!this.disconnected) this.callback([{ isIntersecting }]);
  }
}

import { initMagazinArticle } from "@utils/magazinArticle.ts";

const page = () => {
  document.body.innerHTML = `<main class="o-magazin"><article class="article">
    <div class="body js-magazin-body"><p>Satz<sup><a href="#q2">2</a></sup></p></div>
    <section class="sources"><ol>
      <li id="q1"><div class="source"><a href="/a">Eins</a></div></li>
      <li hidden="until-found" id="q2"><div class="source"><a href="/b">Zwei</a></div></li>
    </ol><button aria-expanded="false" class="more js-magazin-more" type="button">Alle 2 Quellen zeigen</button></section>
  </article></main>`;
  return {
    button: document.querySelector<HTMLButtonElement>(".js-magazin-more")!,
    folded: document.getElementById("q2")!,
  };
};

describe("initMagazinArticle (SPEC E folding)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    FakeObserver.all = [];
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    // jsdom has no beforematch; the tests opt in per case.
    Object.defineProperty(HTMLElement.prototype, "onbeforematch", {
      configurable: true,
      value: null,
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete (HTMLElement.prototype as { onbeforematch?: unknown }).onbeforematch;
  });

  it("„Alle n zeigen“ opens the rest, hides the button and focuses the first revealed link", () => {
    const { button, folded } = page();
    initMagazinArticle();
    button.click();
    expect(folded.hasAttribute("hidden")).toBe(false);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.hidden).toBe(true);
    expect(document.activeElement?.textContent).toBe("Zwei");
    expect(initWordPreview).toHaveBeenCalledWith(document.querySelector(".js-magazin-body"));
  });

  it("opens the list when a footnote to a folded source is clicked, and on beforematch", () => {
    let { folded } = page();
    initMagazinArticle();
    document.querySelector<HTMLAnchorElement>('a[href="#q2"]')!.click();
    expect(folded.hasAttribute("hidden")).toBe(false);

    ({ folded } = page());
    initMagazinArticle();
    folded.dispatchEvent(new Event("beforematch", { bubbles: true }));
    expect(folded.hasAttribute("hidden")).toBe(false);
  });

  it("opens every list right away without beforematch support", () => {
    delete (HTMLElement.prototype as { onbeforematch?: unknown }).onbeforematch;
    const { button, folded } = page();
    initMagazinArticle();
    expect(folded.hasAttribute("hidden")).toBe(false);
    expect(button.hidden).toBe(true);
  });

  it("stops the word preview of the previous page on a page without an article", () => {
    document.body.innerHTML = "<main></main>";
    initMagazinArticle();
    expect(stopWordPreview).toHaveBeenCalled();
  });

  it("stops the scroll spies of the previous article before starting new ones", () => {
    page();
    initMagazinArticle();
    expect(initScrollSpy).toHaveBeenCalledTimes(2);
    page();
    initMagazinArticle();
    expect(stopSpy).toHaveBeenCalledTimes(2);
  });

  it("marks the active contents entry with aria-current=location, one at a time", () => {
    page();
    initMagazinArticle();
    const { onActivate } = (
      initScrollSpy.mock.calls[0] as unknown as [{ onActivate: (l: Element, r: Element) => void }]
    )[0];
    const nav = document.createElement("nav");
    nav.innerHTML = '<a data-toc="a">A</a><a data-toc="b">B</a>';
    const [a, b] = [...nav.querySelectorAll("a")];
    const { getSectionId } = (
      initScrollSpy.mock.calls[0] as unknown as [{ getSectionId: (l: HTMLElement) => string }]
    )[0];
    expect(getSectionId(a as HTMLElement)).toBe("a");
    onActivate(a!, nav);
    onActivate(b!, nav);
    expect(a!.hasAttribute("aria-current")).toBe(false);
    expect(b!.getAttribute("aria-current")).toBe("location");
  });

  it("copes with a list without button, a stray button, clicks off links and a page without a body", () => {
    document.body.innerHTML = `<main class="o-magazin"><article class="article">
      <button class="js-magazin-more" type="button">lose</button>
      <section><ol><li hidden="until-found" id="q1"><a href="/a">Eins</a></li></ol></section>
      <p class="plain">Text</p>
    </article></main>`;
    initMagazinArticle();
    document.querySelector<HTMLElement>(".plain")!.click();
    const folded = document.getElementById("q1")!;
    folded.dispatchEvent(new Event("beforematch", { bubbles: true }));
    expect(folded.hasAttribute("hidden")).toBe(false);
    expect(initWordPreview).not.toHaveBeenCalled();
  });

  it("tracks a click on „Alle n zeigen“ with the section heading", () => {
    const { button } = page();
    button.closest("section")!.insertAdjacentHTML("afterbegin", "<h2> Quellen </h2>");
    initMagazinArticle();
    button.click();
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Magazin", "Section expanded", "Quellen");
  });

  it("tracks nothing when find-in-page or a footnote opens a list", () => {
    const { folded } = page();
    initMagazinArticle();
    document.querySelector<HTMLAnchorElement>('a[href="#q2"]')!.click();
    folded.dispatchEvent(new Event("beforematch", { bubbles: true }));
    expect(trackEvent).not.toHaveBeenCalledWith("Magazin", "Section expanded", expect.anything());
  });

  it("does not watch the end before the visitor scrolls", () => {
    page();
    initMagazinArticle();
    expect(FakeObserver.all).toHaveLength(0);
  });

  it("tracks reading to the end of the body once", () => {
    page();
    initMagazinArticle();
    window.dispatchEvent(new Event("wheel"));
    window.dispatchEvent(new Event("wheel"));
    expect(FakeObserver.all).toHaveLength(1);
    const [observer] = FakeObserver.all;
    expect(observer!.observed).toEqual([
      document.querySelector(".js-magazin-body")!.lastElementChild,
    ]);
    observer!.fire(false);
    observer!.fire();
    observer!.fire();
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Magazin", "Read to end", location.pathname);
    expect(observer!.disconnected).toBe(true);
  });

  it("drops the previous page's observer on the next init", () => {
    page();
    initMagazinArticle();
    window.dispatchEvent(new Event("wheel"));
    page();
    initMagazinArticle();
    window.dispatchEvent(new Event("wheel"));
    expect(FakeObserver.all).toHaveLength(2);
    expect(FakeObserver.all[0]!.disconnected).toBe(true);
    expect(FakeObserver.all[1]!.disconnected).toBe(false);
  });

  it("a page left before any scroll never arms its observer", () => {
    page();
    initMagazinArticle();
    document.body.innerHTML = "<main></main>";
    initMagazinArticle();
    window.dispatchEvent(new Event("wheel"));
    expect(FakeObserver.all).toHaveLength(0);
  });

  it("a scroll of the router (no user input) does not arm the observer", () => {
    page();
    initMagazinArticle();
    window.dispatchEvent(new Event("scroll"));
    expect(FakeObserver.all).toHaveLength(0);
  });

  it.each(["touchmove", "keydown"])("arms on %s", (type) => {
    page();
    initMagazinArticle();
    window.dispatchEvent(new Event(type));
    expect(FakeObserver.all).toHaveLength(1);
  });
});
