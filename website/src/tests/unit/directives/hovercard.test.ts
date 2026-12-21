// @vitest-environment jsdom
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, withDirectives } from "vue";

import { attachHovercard, SHOW_DELAY, vHovercard } from "@/directives/hovercard";
import { HIDE_DELAY } from "@/directives/tooltip";
import { installPopover } from "@/tests/unit/helpers/popover";

const pointer = (type: string, pointerType = "mouse") =>
  Object.assign(new Event(type), { pointerType });
const isOpen = (card: Element | null) => (card as HTMLElement | null)?.style.display === "block";

const setup = (
  render = vi.fn((card: HTMLElement, _signal: AbortSignal) =>
    card.append(Object.assign(document.createElement("a"), { href: "/x", textContent: "Mehr" })),
  ),
) => {
  document.body.innerHTML =
    '<p><a href="/a" id="t">Trigger</a> <a href="/b" id="u">Zweiter</a></p><button id="out">out</button>';
  const trigger = document.getElementById("t")!;
  const cleanup = attachHovercard(trigger, { label: "Kurzinfo zu Trigger", render });
  const card = trigger.nextElementSibling as HTMLElement;
  return { card, cleanup, render, trigger };
};

describe("attachHovercard", () => {
  let uninstall: () => void;
  let cleanup: () => void = () => {};
  beforeEach(() => {
    uninstall = installPopover();
  });
  afterEach(() => {
    cleanup();
    uninstall();
    vi.useRealTimers();
  });

  it("puts a hint popover dialog right after the trigger and wires the trigger", () => {
    const s = setup();
    cleanup = s.cleanup;
    expect(s.card.getAttribute("popover")).toBe("hint");
    expect(s.card.getAttribute("role")).toBe("dialog");
    expect(s.trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(s.trigger.getAttribute("aria-expanded")).toBe("false");
    expect(s.trigger.getAttribute("aria-controls")).toBe(s.card.id);
    expect(s.trigger.style.getPropertyValue("anchor-name")).toBe(`--${s.card.id}`);
    expect(s.card.style.getPropertyValue("position-anchor")).toBe(`--${s.card.id}`);
  });

  it("opens on focus, renders once and stays open while focus moves into the card", () => {
    const s = setup();
    cleanup = s.cleanup;
    s.trigger.focus();
    expect(isOpen(s.card)).toBe(true);
    expect(s.trigger.getAttribute("aria-expanded")).toBe("true");
    expect(s.card.getAttribute("aria-label")).toBe("Kurzinfo zu Trigger");
    expect(s.render).toHaveBeenCalledTimes(1);

    s.card.querySelector("a")!.focus();
    expect(isOpen(s.card)).toBe(true);
    expect(s.render).toHaveBeenCalledTimes(1);

    document.getElementById("out")!.focus();
    expect(isOpen(s.card)).toBe(false);
    expect(s.trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes on Esc, returns focus to the trigger without reopening, and aborts the render signal", () => {
    const s = setup();
    cleanup = s.cleanup;
    s.trigger.focus();
    const signal = s.render.mock.calls[0]?.[1] as AbortSignal;
    s.card.querySelector("a")!.focus();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(isOpen(s.card)).toBe(false);
    expect(document.activeElement).toBe(s.trigger);
    expect(signal.aborted).toBe(true);
  });

  it("opens again after Esc when the browser itself moved focus back during hidePopover", () => {
    const s = setup();
    cleanup = s.cleanup;
    const hide = s.card.hidePopover.bind(s.card);
    s.card.hidePopover = () => {
      hide();
      s.trigger.focus(); // Chrome restores focus that was inside a closing popover
    };
    s.trigger.focus();
    s.card.querySelector("a")!.focus();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(isOpen(s.card)).toBe(false);
    expect(document.activeElement).toBe(s.trigger);

    document.getElementById("out")!.focus();
    s.trigger.focus();
    expect(isOpen(s.card)).toBe(true);
  });

  it("opens on hover after the delay, ignores touch, and closes after the leave delay unless the pointer enters the card", () => {
    vi.useFakeTimers();
    const s = setup();
    cleanup = s.cleanup;
    s.trigger.dispatchEvent(pointer("pointerenter", "touch"));
    vi.advanceTimersByTime(SHOW_DELAY);
    expect(isOpen(s.card)).toBe(false);

    s.trigger.dispatchEvent(pointer("pointerenter"));
    vi.advanceTimersByTime(SHOW_DELAY - 1);
    expect(isOpen(s.card)).toBe(false);
    vi.advanceTimersByTime(1);
    expect(isOpen(s.card)).toBe(true);

    s.trigger.dispatchEvent(pointer("pointerleave"));
    s.card.dispatchEvent(pointer("pointerenter"));
    vi.advanceTimersByTime(HIDE_DELAY);
    expect(isOpen(s.card)).toBe(true);

    s.card.dispatchEvent(pointer("pointerleave"));
    vi.advanceTimersByTime(HIDE_DELAY);
    expect(isOpen(s.card)).toBe(false);
  });

  it("cancels a pending open when the pointer leaves first", () => {
    vi.useFakeTimers();
    const s = setup();
    cleanup = s.cleanup;
    s.trigger.dispatchEvent(pointer("pointerenter"));
    s.trigger.dispatchEvent(pointer("pointerleave"));
    vi.advanceTimersByTime(SHOW_DELAY);
    expect(isOpen(s.card)).toBe(false);
  });

  it("closes on a click outside and on the native light dismiss", () => {
    const s = setup();
    cleanup = s.cleanup;
    s.trigger.focus();
    s.card.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(isOpen(s.card)).toBe(true);
    document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(isOpen(s.card)).toBe(false);

    s.trigger.blur();
    s.trigger.focus();
    s.card.hidePopover(); // e.g. the browser closing a hint for another one
    expect(s.trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("keeps one card open at a time", () => {
    const s = setup();
    const second = document.getElementById("u")!;
    const stop = attachHovercard(second, { label: "Zwei", render: () => {} });
    cleanup = () => {
      s.cleanup();
      stop();
    };
    s.trigger.focus();
    second.dispatchEvent(new FocusEvent("focusin"));
    expect(isOpen(s.card)).toBe(false);
    expect(isOpen(second.nextElementSibling)).toBe(true);
  });

  it("cleanup removes the card and the trigger attributes", () => {
    const s = setup();
    s.trigger.focus();
    s.cleanup();
    expect(document.querySelector('[popover="hint"]')).toBeNull();
    expect(s.trigger.hasAttribute("aria-expanded")).toBe(false);
    expect(s.trigger.style.getPropertyValue("anchor-name")).toBe("");
  });
});

describe("vHovercard", () => {
  it("attaches on mount and cleans up on unmount", () => {
    const uninstall = installPopover();
    const Comp = defineComponent({
      render: () =>
        withDirectives(h("a", { href: "/a" }, "Wort"), [
          [vHovercard, { label: "Kurzinfo", render: () => {} }],
        ]),
    });
    const wrapper = mount(Comp, { attachTo: document.body });
    expect(document.querySelector('[popover="hint"]')).not.toBeNull();
    wrapper.unmount();
    expect(document.querySelector('[popover="hint"]')).toBeNull();
    uninstall();
  });
});
