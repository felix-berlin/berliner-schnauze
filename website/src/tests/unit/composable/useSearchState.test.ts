import { useSearchState } from "@composables/useSearchState";
import { EMPTY_STATE } from "@lib/search/state";
import { afterEach, describe, expect, it, vi } from "vitest";
import { effectScope } from "vue";

const known = { content: [], pos: [] } as unknown as Parameters<typeof useSearchState>[1];

afterEach(() => {
  vi.useRealTimers();
  history.replaceState(null, "", "/wort");
});

describe("useSearchState", () => {
  it("replaces the url 150 ms after typing", () => {
    vi.useFakeTimers();
    const scope = effectScope();
    const { set } = scope.run(() => useSearchState(EMPTY_STATE, known))!;
    set({ q: "aal" });
    expect(location.search).toBe("");
    vi.advanceTimersByTime(150);
    expect(location.search).toBe("?q=aal");
    scope.stop();
  });

  it("a write still pending when the island goes away never touches the url", () => {
    vi.useFakeTimers();
    const scope = effectScope();
    const { set } = scope.run(() => useSearchState(EMPTY_STATE, known))!;
    set({ q: "aal" });
    scope.stop();
    history.replaceState(null, "", "/wort/anmachen"); // the navigation that took the page away
    vi.advanceTimersByTime(300);
    expect(location.pathname).toBe("/wort/anmachen");
  });

  it("flush writes a pending url at once, so a navigation within 150 ms keeps ?q= in the old entry", () => {
    vi.useFakeTimers();
    const scope = effectScope();
    const { flush, set } = scope.run(() => useSearchState(EMPTY_STATE, known))!;
    set({ q: "aal" });
    flush();
    expect(location.search).toBe("?q=aal");
    history.pushState(null, "", "/wort/aal"); // the navigation
    scope.stop();
    vi.advanceTimersByTime(300);
    expect(location.pathname).toBe("/wort/aal");
    expect(location.search).toBe("");
  });

  it("does not touch the history when the state already matches the url", () => {
    vi.useFakeTimers();
    history.replaceState(null, "", "/wort?q=aal");
    const spy = vi.spyOn(history, "replaceState");
    const scope = effectScope();
    const { set } = scope.run(() => useSearchState(EMPTY_STATE, known))!;
    set({ q: "aal" });
    vi.advanceTimersByTime(150);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
    scope.stop();
  });

  it("follows Back and Forward: popstate re-reads the url into the state", () => {
    const scope = effectScope();
    const parsable = { areas: [], pos: [], themes: [] } as unknown as typeof known;
    const { state } = scope.run(() => useSearchState(EMPTY_STATE, parsable))!;
    history.replaceState(null, "", "/wort?q=anmachen");
    window.dispatchEvent(new PopStateEvent("popstate"));
    expect(state.value.q).toBe("anmachen");
    scope.stop();
  });
});
