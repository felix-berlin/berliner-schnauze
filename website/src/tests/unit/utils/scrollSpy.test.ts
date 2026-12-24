// @vitest-environment jsdom
import { initScrollSpy } from "@utils/scrollSpy";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("initScrollSpy", () => {
  let observeMock: ReturnType<typeof vi.fn>;
  let intersectionObserverMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    observeMock = vi.fn();
    intersectionObserverMock = vi.fn(function (this: { callback: unknown }, callback: unknown) {
      this.callback = callback;
      return {
        disconnect: vi.fn(),
        observe: observeMock,
        takeRecords: vi.fn(),
        unobserve: vi.fn(),
      };
    });
    vi.stubGlobal("IntersectionObserver", intersectionObserverMock);
    document.body.innerHTML = "";
  });

  const getObserverCallback = () => intersectionObserverMock.mock.calls[0]?.[0];

  /** A nav with one link per id and the matching sections. */
  const page = (...ids: string[]) => {
    const links = ids.map((id) => `<a href="#${id}">${id}</a>`).join("");
    const sections = ids.map((id) => `<section id="${id}"></section>`).join("");
    document.body.innerHTML = `<nav class="nav">${links}</nav>${sections}`;
  };
  const spy = (options: Partial<Parameters<typeof initScrollSpy>[0]> = {}) =>
    initScrollSpy({
      activeClass: "is-active",
      getSectionId: (link) => link.getAttribute("href")?.slice(1),
      linkSelector: "a",
      navSelector: ".nav",
      ...options,
    });

  it("does nothing when the nav is not found", () => {
    spy({ navSelector: ".missing-nav" });
    expect(intersectionObserverMock).not.toHaveBeenCalled();
  });

  it("does nothing when none of the links resolve to a section in the DOM", () => {
    document.body.innerHTML = `
      <nav class="nav"><a href="#missing">Missing</a></nav>
    `;
    spy();
    expect(intersectionObserverMock).not.toHaveBeenCalled();
  });

  it("returns a cleanup that disconnects the observer", () => {
    const disconnect = vi.fn();
    intersectionObserverMock.mockImplementation(function () {
      return { disconnect, observe: observeMock, takeRecords: vi.fn(), unobserve: vi.fn() };
    });
    page("a");
    const stop = spy({ activeClass: undefined });
    expect(disconnect).not.toHaveBeenCalled();
    stop();
    expect(disconnect).toHaveBeenCalledTimes(1);
    expect(spy({ navSelector: ".gone" })).toBeTypeOf("function");
  });

  it("observes every section referenced by a link", () => {
    page("a", "b");
    spy();
    expect(observeMock).toHaveBeenCalledTimes(2);
  });

  it("marks the topmost intersecting section's link active and calls onActivate", () => {
    page("a", "b");
    const onActivate = vi.fn();
    spy({ onActivate });

    const callback = getObserverCallback();
    const linkB = document.querySelector('a[href="#b"]');
    callback([
      { boundingClientRect: { top: 50 }, isIntersecting: true, target: { id: "b" } },
      { boundingClientRect: { top: 10 }, isIntersecting: true, target: { id: "a" } },
    ]);

    const linkA = document.querySelector('a[href="#a"]');
    expect(linkA?.classList.contains("is-active")).toBe(true);
    expect(linkB?.classList.contains("is-active")).toBe(false);
    expect(onActivate).toHaveBeenCalledWith(linkA, document.querySelector(".nav"));
  });

  it("marks a clicked link active immediately, before the observer catches a fragment jump", () => {
    document.body.innerHTML = `
      <nav class="nav"><a href="#a">A</a><a href="#b"><span>B</span></a></nav>
      <section id="a"></section><section id="b"></section>
    `;
    const onActivate = vi.fn();
    const stop = spy({ onActivate });
    const linkA = document.querySelector<HTMLAnchorElement>('a[href="#a"]')!;
    const linkB = document.querySelector('a[href="#b"]')!;
    linkA.click();
    document.querySelector("nav span")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    getObserverCallback()([
      {
        boundingClientRect: { top: 0 },
        isIntersecting: true,
        target: document.getElementById("a"),
      },
    ]);
    expect(linkA.classList.contains("is-active")).toBe(false);
    expect(linkB.classList.contains("is-active")).toBe(true);
    expect(onActivate).toHaveBeenLastCalledWith(linkB, document.querySelector(".nav"));
    stop();
  });

  it("swaps the active class when a different section becomes current", () => {
    page("a", "b");
    spy();

    const callback = getObserverCallback();
    const linkA = document.querySelector('a[href="#a"]');
    const linkB = document.querySelector('a[href="#b"]');

    callback([{ boundingClientRect: { top: 0 }, isIntersecting: true, target: { id: "a" } }]);
    expect(linkA?.classList.contains("is-active")).toBe(true);

    callback([{ boundingClientRect: { top: 0 }, isIntersecting: true, target: { id: "b" } }]);
    expect(linkA?.classList.contains("is-active")).toBe(false);
    expect(linkB?.classList.contains("is-active")).toBe(true);
  });

  it("without activeClass adds no class but still switches the link and calls onActivate", () => {
    page("a", "b");
    const onActivate = vi.fn();
    spy({ activeClass: undefined, onActivate });

    const callback = getObserverCallback();
    const nav = document.querySelector(".nav");
    const linkA = document.querySelector('a[href="#a"]');
    const linkB = document.querySelector('a[href="#b"]');

    callback([{ boundingClientRect: { top: 0 }, isIntersecting: true, target: { id: "a" } }]);
    callback([{ boundingClientRect: { top: 0 }, isIntersecting: true, target: { id: "b" } }]);

    expect(onActivate.mock.calls).toEqual([
      [linkA, nav],
      [linkB, nav],
    ]);
    expect(linkA?.getAttribute("class")).toBeNull();
    expect(linkB?.getAttribute("class")).toBeNull();
  });

  it("ignores non-intersecting entries", () => {
    page("a");
    spy();

    const callback = getObserverCallback();
    callback([{ boundingClientRect: { top: 0 }, isIntersecting: false, target: { id: "a" } }]);
    expect(document.querySelector('a[href="#a"]')?.classList.contains("is-active")).toBe(false);
  });

  it("uses the provided rootMargin", () => {
    page("a");
    spy({ rootMargin: "-10% 0px -80% 0px" });
    expect(intersectionObserverMock).toHaveBeenCalledWith(expect.any(Function), {
      rootMargin: "-10% 0px -80% 0px",
    });
  });

  it("defaults rootMargin when not provided", () => {
    page("a");
    spy();
    expect(intersectionObserverMock).toHaveBeenCalledWith(expect.any(Function), {
      rootMargin: "-20% 0px -70% 0px",
    });
  });

  it("skips links whose getSectionId resolves to a falsy value", () => {
    document.body.innerHTML = `
      <nav class="nav">
        <a>No href</a>
        <a href="#a">A</a>
      </nav>
      <section id="a"></section>
    `;
    spy();
    expect(observeMock).toHaveBeenCalledTimes(1);
  });

  it("disconnects the previous observer for the same nav on re-init", () => {
    page("a");
    spy();
    const first = intersectionObserverMock.mock.results[0]?.value;
    spy();
    expect(first.disconnect).toHaveBeenCalledTimes(1);
  });

  const entry = (id: string, top = 0) => ({
    boundingClientRect: { top },
    isIntersecting: true,
    target: document.getElementById(id),
  });
  const click = (el: Element | ChildNode) =>
    el.dispatchEvent(new MouseEvent("click", { bubbles: true }));

  it("ignores non-link clicks, unknown links, and already-active sections", () => {
    document.body.innerHTML = `
      <nav class="nav">
        Text node
        <a>No href</a>
        <a href="#missing">Missing</a>
        <a href="#a">A</a>
      </nav>
      <section id="a"></section>
    `;
    const onActivate = vi.fn();
    const stop = spy({ onActivate });
    const nav = document.querySelector(".nav")!;
    for (const target of [
      nav.firstChild!,
      nav,
      document.querySelector("a:not([href])")!,
      document.querySelector('a[href="#missing"]')!,
    ]) {
      click(target);
    }

    const callback = getObserverCallback();
    callback([entry("a")]);
    callback([entry("a")]);
    expect(onActivate).toHaveBeenCalledTimes(1);
    stop();
  });

  describe("clicked lock", () => {
    let stop: () => void;
    let linkA: Element;
    let linkB: Element;

    beforeEach(() => {
      vi.useFakeTimers();
      page("a", "b");
      stop = spy();
      linkA = document.querySelector('a[href="#a"]')!;
      linkB = document.querySelector('a[href="#b"]')!;
    });
    afterEach(() => vi.useRealTimers());

    it("keeps the clicked section active while it intersects", () => {
      window.dispatchEvent(new Event("scroll")); // no pending click: nothing happens
      click(linkB);
      getObserverCallback()([entry("a"), entry("b", 10)]);
      expect(linkB.classList.contains("is-active")).toBe(true);
      stop();
    });

    it("hands control back to the observer 150 ms after scrolling stops", () => {
      click(linkB);
      window.dispatchEvent(new Event("scroll"));
      window.dispatchEvent(new Event("scroll"));
      vi.advanceTimersByTime(150);
      getObserverCallback()([entry("a")]);
      expect(linkA.classList.contains("is-active")).toBe(true);
      stop();
    });

    it("releases the lock after the 1200 ms fallback without scroll events", () => {
      click(linkB);
      vi.advanceTimersByTime(1200);
      getObserverCallback()([entry("a")]);
      expect(linkA.classList.contains("is-active")).toBe(true);
      stop();
    });

    it("unmounts cleanly with a pending click and scroll timer", () => {
      click(linkB);
      window.dispatchEvent(new Event("scroll"));
      expect(stop).not.toThrow();
    });
  });
});
