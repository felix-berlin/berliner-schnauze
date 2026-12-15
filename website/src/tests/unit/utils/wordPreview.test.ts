// @vitest-environment jsdom
import { HOVER_DELAY, initWordPreview } from "@utils/wordPreview.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const data = { audio: "/a.mp3", translation: "Bedeutung", type: "Substantiv", word: "Testwort" };

const setup = (isDesktop = true, load = vi.fn().mockResolvedValue(data)) => {
  document.body.innerHTML =
    '<div id="body"><p>Ein <a href="/wort/testwort" data-word="testwort">Testwort</a> und <a href="/x">anderes</a>.</p></div>';
  const root = document.getElementById("body")!;
  const cleanup = initWordPreview(root, { isDesktop: () => isDesktop, load });
  const link = root.querySelector<HTMLAnchorElement>("a[data-word]")!;
  return { cleanup, link, load, root };
};
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');
const flush = () => new Promise((r) => setTimeout(r, 0));

describe("initWordPreview (SPEC F)", () => {
  let cleanup: () => void = () => {};
  beforeEach(() => vi.useRealTimers());
  afterEach(() => cleanup());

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
    s.link.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    vi.advanceTimersByTime(HOVER_DELAY - 1);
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
    s.link.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    await new Promise((r) => setTimeout(r, HOVER_DELAY + 20));
    expect(s.link.hasAttribute("aria-haspopup")).toBe(false);
    expect(dialog()).toBeNull();
    expect(s.load).not.toHaveBeenCalled();
  });
});
