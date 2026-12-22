// @vitest-environment jsdom
import { HEADER_TOGGLE_EVENT, initHeaderScroll } from "@utils/headerScroll";
import { beforeEach, describe, expect, it, vi } from "vitest";

const root = document.documentElement;
let header: HTMLElement;
let held: boolean;

const scrollTo = (y: number) => {
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
  window.dispatchEvent(new Event("scroll"));
};
const hidden = () => header.dataset.state === "hidden";

beforeEach(() => {
  Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
  Object.defineProperty(root, "scrollHeight", { configurable: true, value: 5000 });
  root.removeAttribute("style");
  held = false;
  header = document.createElement("header");
  // jsdom does not know :popover-open; the selector itself is covered in Playwright.
  header.querySelector = (() => (held ? document.body : null)) as typeof header.querySelector;
  initHeaderScroll(header);
});

describe("initHeaderScroll", () => {
  it("hides below 80px after 8px downwards and returns on the first move up", () => {
    const toggled = vi.fn();
    window.addEventListener(HEADER_TOGGLE_EVENT, toggled);
    scrollTo(60);
    expect(hidden()).toBe(false);
    scrollTo(100);
    expect(hidden()).toBe(true);
    expect(root.style.getPropertyValue("--site-header-offset")).toBe("0px");
    scrollTo(99);
    expect(hidden()).toBe(false);
    expect(root.style.getPropertyValue("--site-header-offset")).toBe("");
    expect(toggled).toHaveBeenCalledTimes(2);
    window.removeEventListener(HEADER_TOGGLE_EVENT, toggled);
  });

  it("adds up small steps and ignores iOS overscroll", () => {
    scrollTo(100);
    scrollTo(99);
    scrollTo(103);
    expect(hidden()).toBe(false);
    scrollTo(108);
    expect(hidden()).toBe(true);
    scrollTo(-40);
    expect(hidden()).toBe(false);
  });

  it("stays while something in it is open or keyboard focused", () => {
    held = true;
    scrollTo(400);
    expect(hidden()).toBe(false);
  });

  it("is not held by a focus that followed a tap or click", () => {
    header.querySelector = ((selector: string) =>
      selector === ":focus-visible" ? document.body : null) as typeof header.querySelector;
    scrollTo(400);
    expect(hidden()).toBe(false);
    window.dispatchEvent(new Event("pointerdown"));
    scrollTo(500);
    expect(hidden()).toBe(true);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "PageDown" }));
    scrollTo(490);
    scrollTo(600);
    expect(hidden()).toBe(true); // scrolling by key is no keyboard focus
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
    scrollTo(490);
    scrollTo(600);
    expect(hidden()).toBe(false);
  });

  it("returns for keyboard focus only", () => {
    const button = document.createElement("button");
    header.append(button);
    const visible = vi.spyOn(button, "matches").mockReturnValue(false);
    scrollTo(400);
    button.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(hidden()).toBe(true);
    visible.mockReturnValue(true);
    button.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(hidden()).toBe(false);
  });

  it("shows again after a navigation and counts from the restored position", () => {
    scrollTo(400);
    Object.defineProperty(window, "scrollY", { configurable: true, value: 900 });
    document.dispatchEvent(new Event("astro:page-load"));
    expect(hidden()).toBe(false);
    window.dispatchEvent(new Event("scroll"));
    expect(hidden()).toBe(false);
  });
});
