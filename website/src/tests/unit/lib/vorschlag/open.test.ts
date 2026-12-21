// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { dialog, closeStore, openStore } = vi.hoisted(() => ({
  closeStore: vi.fn(),
  dialog: { addEventListener: vi.fn(), open: true, removeEventListener: vi.fn() },
  openStore: vi.fn(),
}));
vi.mock("@stores/modal.ts", () => ({
  $element: { get: () => dialog },
  close: closeStore,
  open: openStore,
}));
vi.mock("@stores/toastNotify.ts", () => ({ dismissToast: vi.fn() }));
vi.mock("@components/VorschlagForm.vue", () => ({ default: {} }));

import { closeVorschlag, openVorschlag } from "@lib/vorschlag/open.ts";

let back: ReturnType<typeof vi.spyOn>;
// What the inline script in Layout.astro does: ask the hook before the router, skip the router when it says yes.
type Hook = (event: PopStateEvent) => boolean;
const pop = (state: unknown = null): boolean =>
  (window as { __vorschlagPop?: Hook }).__vorschlagPop!(new PopStateEvent("popstate", { state }));

beforeEach(() => {
  dialog.open = true;
  closeStore.mockReset();
  openStore.mockReset();
  history.replaceState({ index: 3 }, "", "/wort");
  back = vi.spyOn(history, "back").mockImplementation(() => undefined);
});
afterEach(() => {
  // The module keeps its state between tests: a navigation of the router resets it.
  document.dispatchEvent(new Event("astro:before-swap"));
  back.mockRestore();
});

describe("openVorschlag", () => {
  it("opens the shared modal with the word and pushes one history entry that keeps the router's state", async () => {
    await openVorschlag({ word: "Beispielwort" });
    expect(openStore).toHaveBeenCalledOnce();
    expect(openStore.mock.calls[0]![0].view.props).toMatchObject({
      view: "modal",
      word: "Beispielwort",
    });
    expect(history.state).toEqual({ index: 3, vorschlag: true });
    const length = history.length;
    await openVorschlag();
    expect(history.length).toBe(length);
  });

  it("on the suggestion page it only focuses the word field", async () => {
    history.replaceState({}, "", "/wort-vorschlagen");
    document.body.innerHTML = '<input id="vorschlag-word" />';
    await openVorschlag();
    expect(openStore).not.toHaveBeenCalled();
    expect(document.activeElement?.id).toBe("vorschlag-word");
  });
});

describe("history of the dialog", () => {
  it("closes on Back and tells the ClientRouter to skip the event", async () => {
    await openVorschlag();
    expect(pop({ index: 3 })).toBe(true);
    await vi.waitFor(() => expect(closeStore).toHaveBeenCalled());
    expect(back).not.toHaveBeenCalled();
  });

  it("goes back once when closed in the page, and swallows the event that causes", async () => {
    await openVorschlag();
    await closeVorschlag();
    expect(back).toHaveBeenCalledOnce();
    expect(pop({ index: 3 })).toBe(true);
    expect(pop({ index: 2 })).toBe(false);
  });

  it("leaves popstate events alone while no dialog entry exists", () => {
    expect(pop({ index: 2 })).toBe(false);
  });

  it("forgets the entry when the router swaps the page, so a later Back is the router's", async () => {
    await openVorschlag();
    document.dispatchEvent(new Event("astro:before-swap"));
    expect(closeStore).toHaveBeenCalled();
    expect(pop({ index: 2 })).toBe(false);
  });
});
