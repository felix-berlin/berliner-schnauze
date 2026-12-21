// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { openVorschlag } = vi.hoisted(() => ({ openVorschlag: vi.fn() }));
vi.mock("@lib/vorschlag/open.ts", () => ({ openVorschlag }));

import { initVorschlagTriggers } from "@lib/vorschlag/triggers.ts";

let stop: () => void;
beforeEach(() => {
  openVorschlag.mockReset().mockResolvedValue(undefined);
  document.body.innerHTML = `
    <header><a id="header" href="/wort-vorschlagen">Wort vorschlagen</a></header>
    <nav class="c-main-menu"><a id="menu" href="/wort-vorschlagen">Wort vorschlagen</a></nav>
    <footer><a id="footer" href="/wort-vorschlagen">Wort vorschlagen</a></footer>
    <a id="page" href="/wort-vorschlagen">Wort vorschlagen</a>
    <a id="search" href="/wort-vorschlagen?wort=Kiezkram">Wort vorschlagen</a>
    <a id="thema" href="/wort-vorschlagen" data-thema="essen">Wort vorschlagen</a>
    <a id="other" href="/wort/kiez">Kiez</a>`;
  stop = initVorschlagTriggers();
});
afterEach(() => stop());

const click = (id: string, init: MouseEventInit = {}) => {
  const event = new MouseEvent("click", { bubbles: true, cancelable: true, ...init });
  document.getElementById(id)!.dispatchEvent(event);
  return event;
};

describe("initVorschlagTriggers", () => {
  it("opens the modal instead of following the link", async () => {
    expect(click("page").defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(openVorschlag).toHaveBeenCalled());
    expect(openVorschlag).toHaveBeenCalledWith(
      expect.objectContaining({ thema: "", trigger: document.getElementById("page"), word: "" }),
    );
  });

  it.each(["header", "menu", "footer"])("lets the %s link navigate to the page", (id) => {
    expect(click(id).defaultPrevented).toBe(false);
    expect(openVorschlag).not.toHaveBeenCalled();
  });

  it("hands over ?wort= and data-thema", async () => {
    click("search");
    await vi.waitFor(() => expect(openVorschlag).toHaveBeenCalledTimes(1));
    expect(openVorschlag).toHaveBeenLastCalledWith(expect.objectContaining({ word: "Kiezkram" }));
    click("thema");
    await vi.waitFor(() => expect(openVorschlag).toHaveBeenCalledTimes(2));
    expect(openVorschlag).toHaveBeenLastCalledWith(expect.objectContaining({ thema: "essen" }));
  });

  it("leaves other links and modified clicks to the browser", () => {
    expect(click("other").defaultPrevented).toBe(false);
    expect(click("page", { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(click("page", { button: 1 }).defaultPrevented).toBe(false);
    expect(openVorschlag).not.toHaveBeenCalled();
  });

  it("falls back to the plain link when the form cannot be loaded", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", {
      assign,
      href: location.href,
      origin: location.origin,
    });
    openVorschlag.mockRejectedValue(new Error("chunk"));
    click("page");
    await vi.waitFor(() => expect(assign).toHaveBeenCalled());
    vi.unstubAllGlobals();
  });
});
