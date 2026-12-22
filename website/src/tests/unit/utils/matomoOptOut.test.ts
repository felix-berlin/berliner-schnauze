// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { initMatomoOptOut, isTracked, renderMatomoOptOut } from "../../../utils/matomoOptOut";

const clear = () =>
  document.cookie.split("; ").forEach((c) => {
    document.cookie = `${c.split("=")[0]}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
  });

beforeEach(clear);

const change = (root: HTMLElement, checked: boolean) => {
  const box = root.querySelector("input") as HTMLInputElement;
  box.checked = checked;
  box.dispatchEvent(new Event("change"));
};

describe("matomo opt-out", () => {
  it("tracks by default and shows a checked box", () => {
    const root = document.createElement("div");
    renderMatomoOptOut(root);
    expect(isTracked()).toBe(true);
    expect(root.querySelector("input")?.checked).toBe(true);
    const box = root.querySelector("input")!;
    expect(box.role).toBe("switch");
    expect(box.parentElement?.textContent?.trim()).toBe("Meinen Besuch mitzählen");
    expect(root.querySelector(`#${box.getAttribute("aria-describedby")}`)).not.toBeNull();
    expect(root.textContent).toContain("An. Schalte es hier aus");
  });

  it("keeps the same input, so the focus stays, and replaces the fallback line", () => {
    const root = document.createElement("div");
    root.innerHTML = '<span class="fallback">ohne JavaScript</span>';
    document.body.append(root);
    renderMatomoOptOut(root);
    const box = root.querySelector("input")!;
    box.focus();
    change(root, false);
    expect(root.querySelector("input")).toBe(box);
    expect(document.activeElement).toBe(box);
    expect(root.querySelector(".fallback")).toBeNull();
    root.remove();
  });

  it("unchecking sets the cookie matomo.js honours, checking brings tracking back", () => {
    const root = document.createElement("div");
    renderMatomoOptOut(root);
    change(root, false);
    expect(document.cookie).toMatch(/mtm_consent_removed=\d+/);
    expect(isTracked()).toBe(false);
    expect(root.querySelector("input")?.checked).toBe(false);
    expect(root.textContent).toContain("Aus. Dein Besuch wird nicht gezählt.");
    expect(root.querySelectorAll("input")).toHaveLength(1);
    change(root, true);
    expect(isTracked()).toBe(true);
    expect(document.cookie).not.toContain("mtm_consent_removed");
  });

  it("says so when the browser does not keep the cookie", () => {
    const root = document.createElement("div");
    renderMatomoOptOut(root);
    const spy = vi.spyOn(document, "cookie", "set").mockImplementation(() => {});
    change(root, false);
    spy.mockRestore();
    expect(root.textContent).toContain("lässt das Speichern nicht zu");
    expect(root.querySelector("input")?.checked).toBe(true);
  });

  it("does not throw when cookie access throws", () => {
    const get = vi.spyOn(document, "cookie", "get").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    const root = document.createElement("div");
    expect(() => renderMatomoOptOut(root)).not.toThrow();
    get.mockRestore();
  });

  it("initMatomoOptOut draws the box and again after a page swap", () => {
    document.body.innerHTML = '<div id="matomo-opt-out"></div>';
    initMatomoOptOut();
    expect(document.querySelectorAll("#matomo-opt-out input")).toHaveLength(1);
    document.body.innerHTML = '<div id="matomo-opt-out"></div>';
    document.dispatchEvent(new Event("astro:page-load"));
    expect(document.querySelectorAll("#matomo-opt-out input")).toHaveLength(1);
  });

  // WebKit keeps a cookie whose expiry is the current second, which `now - 1ms` becomes in `expires`.
  it("expires the cookie well in the past when tracking is switched on again", () => {
    const written: string[] = [];
    vi.spyOn(document, "cookie", "set").mockImplementation((value) => void written.push(value));
    const root = document.createElement("div");
    renderMatomoOptOut(root);
    root.querySelector("input")!.dispatchEvent(new Event("change"));
    const expires = /expires=([^;]+)/.exec(written[0]!)![1]!;
    expect(Date.now() - Date.parse(expires)).toBeGreaterThan(3_600_000);
    vi.restoreAllMocks();
  });
});
