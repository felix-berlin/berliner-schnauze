// @vitest-environment jsdom
import { initWordPreview, stopWordPreview } from "@utils/wordPreview.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SHOW_DELAY } from "@/directives/hovercard";
import { HIDE_DELAY } from "@/directives/tooltip";
import { installPopover } from "@/tests/unit/helpers/popover";

const data = { audio: "/a.mp3", translation: "Bedeutung", type: "Substantiv", word: "Testwort" };

const setup = (isDesktop = true, load = vi.fn().mockResolvedValue(data)) => {
  document.body.innerHTML =
    '<div id="body"><p>Ein <a href="/wort/testwort" data-word="testwort">Testwort</a> und <a href="/x">anderes</a>.</p></div>';
  const root = document.getElementById("body")!;
  const cleanup = initWordPreview(root, { isDesktop: () => isDesktop, load });
  const link = root.querySelector<HTMLAnchorElement>("a[data-word]")!;
  return { cleanup, link, load, root };
};
// The open card (the hovercard keeps closed cards in the DOM; the popover helper shows an open one).
const dialog = () =>
  [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].find((c) => c.style.display === "block") ?? null;
const pointer = (type: string) => Object.assign(new Event(type), { pointerType: "mouse" });
const flush = () => new Promise((r) => setTimeout(r, 0));

describe("initWordPreview (SPEC F)", () => {
  let cleanup: () => void = () => {};
  let uninstall: () => void;
  beforeEach(() => {
    vi.useRealTimers();
    uninstall = installPopover();
  });
  afterEach(() => {
    cleanup();
    uninstall();
  });

  it("opens on focus as a dialog right after the link, with the loaded data", async () => {
    const s = setup();
    cleanup = s.cleanup;
    expect(s.link.getAttribute("aria-haspopup")).toBe("dialog");
    s.link.focus();
    await flush();

    const panel = dialog()!;
    expect(panel).not.toBeNull();
    expect(s.link.nextElementSibling).toBe(panel);
    expect(panel.getAttribute("aria-label")).toBe("Kurzinfo zu Testwort");
    expect(s.link.getAttribute("aria-expanded")).toBe("true");
    expect(s.link.getAttribute("aria-controls")).toBe(panel.id);
    expect(s.load).toHaveBeenCalledWith("testwort");
    expect(panel.textContent).toContain("Substantiv");
    expect(panel.textContent).toContain("Bedeutung");
    expect(panel.querySelector("button")?.getAttribute("aria-label")).toBe("Testwort anhören");
    expect(panel.querySelector("a")?.textContent).toBe("Zur Wortseite");
  });

  it("closes on Esc and returns focus to the link", async () => {
    const s = setup();
    cleanup = s.cleanup;
    s.link.focus();
    await flush();
    dialog()!.querySelector("a")!.focus();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

    expect(dialog()).toBeNull();
    expect(s.link.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(s.link);
  });

  it("opens on hover only after the delay", async () => {
    vi.useFakeTimers();
    const s = setup();
    cleanup = s.cleanup;
    s.link.dispatchEvent(pointer("pointerenter"));
    vi.advanceTimersByTime(SHOW_DELAY - 1);
    expect(dialog()).toBeNull();
    vi.advanceTimersByTime(1);
    expect(dialog()).not.toBeNull();
  });

  it("shows only the word and „Zur Wortseite“ when loading fails", async () => {
    const s = setup(true, vi.fn().mockRejectedValue(new Error("offline")));
    cleanup = s.cleanup;
    s.link.focus();
    await flush();
    expect(dialog()!.textContent).toBe("TestwortZur Wortseite");
    expect(dialog()!.querySelector("button")).toBeNull();
  });

  it("closes on a click outside", async () => {
    const s = setup();
    cleanup = s.cleanup;
    s.link.focus();
    await flush();
    document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(dialog()).toBeNull();
  });

  it("does nothing on mobile: no popup attributes, no dialog", async () => {
    const s = setup(false);
    cleanup = s.cleanup;
    s.link.focus();
    s.link.dispatchEvent(pointer("pointerenter"));
    await new Promise((r) => setTimeout(r, SHOW_DELAY + 20));
    expect(s.link.hasAttribute("aria-haspopup")).toBe(false);
    expect(dialog()).toBeNull();
    expect(s.load).not.toHaveBeenCalled();
  });

  it("plays the audio, and disables the button when the file does not load", async () => {
    const play = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("404"));
    vi.stubGlobal(
      "Audio",
      vi.fn(function Audio() {
        return { play };
      }),
    );
    const s = setup();
    cleanup = s.cleanup;
    s.link.focus();
    await flush();
    const button = dialog()!.querySelector("button")!;
    button.click();
    await flush();
    expect(play).toHaveBeenCalledTimes(1);
    expect(button.disabled).toBe(false);
    button.click();
    await flush();
    expect(button.disabled).toBe(true);
    vi.unstubAllGlobals();
  });

  it("closes after the leave delay, unless the pointer moves into the dialog", async () => {
    vi.useFakeTimers();
    const s = setup();
    cleanup = s.cleanup;
    s.link.dispatchEvent(pointer("pointerenter"));
    vi.advanceTimersByTime(SHOW_DELAY);
    const panel = dialog()!;

    s.link.dispatchEvent(
      pointer("pointerleave"),
    );
    panel.dispatchEvent(pointer("pointerenter"));
    vi.advanceTimersByTime(HIDE_DELAY);
    expect(dialog()).not.toBeNull();

    panel.dispatchEvent(
      pointer("pointerleave"),
    );
    vi.advanceTimersByTime(HIDE_DELAY);
    expect(dialog()).toBeNull();
  });

  it("ignores data that arrives after the dialog closed", async () => {
    let resolve: (value: typeof data) => void = () => {};
    const s = setup(
      true,
      vi.fn(() => new Promise<typeof data>((r) => (resolve = r))),
    );
    cleanup = s.cleanup;
    s.link.focus();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    resolve(data);
    await flush();
    expect(dialog()).toBeNull();
    s.link.blur();
    s.link.focus();
    expect(dialog()!.textContent).toBe("TestwortZur Wortseite");
  });

  it("loads from /api/word-preview by default; a failed response keeps the fallback", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ json: async () => data, ok: true })
      .mockResolvedValueOnce({ ok: false });
    vi.stubGlobal("fetch", fetchMock);
    document.body.innerHTML =
      '<div id="body"><a href="/wort/test-wort" data-word="test wort">x</a></div>';
    const root = document.getElementById("body")!;
    cleanup = initWordPreview(root, { isDesktop: () => true });
    const link = root.querySelector<HTMLAnchorElement>("a")!;
    link.focus();
    await flush();
    expect(fetchMock).toHaveBeenCalledWith("/api/word-preview?slug=test%20wort");
    expect(dialog()!.textContent).toContain("Bedeutung");

    link.blur();
    link.focus();
    await flush();
    expect(dialog()!.querySelector(".translation")).toBeNull();
    vi.unstubAllGlobals();
  });

  it("stopWordPreview removes the listeners of the previous page", async () => {
    const s = setup();
    cleanup = () => {};
    stopWordPreview();
    s.link.focus();
    await flush();
    expect(dialog()).toBeNull();
  });

  it("decides desktop by the 808px media query when no check is passed", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: false })),
    );
    document.body.innerHTML = '<div id="body"><a href="/wort/x" data-word="x">x</a></div>';
    cleanup = initWordPreview(document.getElementById("body")!);
    expect(window.matchMedia).toHaveBeenCalledWith("(min-width: 50.5rem)");
    expect(document.querySelector("a")!.hasAttribute("aria-haspopup")).toBe(false);
    vi.unstubAllGlobals();
  });

  it("shows only the rows the data has, and opens a word once", async () => {
    const s = setup(true, vi.fn().mockResolvedValue({ word: "Testwort" }));
    cleanup = s.cleanup;
    s.link.focus();
    await flush();
    s.root.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    s.link.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    await flush();
    expect(s.load).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(1);
    expect(dialog()!.querySelector("small, .translation, button")).toBeNull();
  });

  it("ignores Esc and pointer leaves while closed; Esc after hover keeps focus where it is", async () => {
    vi.useFakeTimers();
    const s = setup();
    cleanup = s.cleanup;
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    s.link.dispatchEvent(
      pointer("pointerleave"),
    );
    s.root.firstChild!.firstChild!.dispatchEvent(pointer("pointerenter"));
    vi.advanceTimersByTime(SHOW_DELAY);
    expect(dialog()).toBeNull();

    s.link.dispatchEvent(pointer("pointerenter"));
    vi.advanceTimersByTime(SHOW_DELAY);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    expect(dialog()).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(dialog()).toBeNull();
    expect(document.activeElement).not.toBe(s.link);
  });
});
