import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// ─── open ─────────────────────────────────────────────────────────────────────

describe("open", () => {
  it("merges provided props into $props", async () => {
    const { open, $props } = await import("@stores/modal.ts");
    open({ props: { class: "c-test", width: "400px" } });
    expect($props.get().class).toBe("c-test");
    expect($props.get().width).toBe("400px");
  });

  it("stores view props in $view", async () => {
    const { open, $view } = await import("@stores/modal.ts");
    const viewProps = { title: "Hallo" };
    open({ view: { props: viewProps } });
    expect($view.get().props).toEqual(viewProps);
  });

  it("calls el.showModal() on the registered dialog element after nextTick", async () => {
    const { open, $element } = await import("@stores/modal.ts");
    const fakeDialog = { showModal: vi.fn() } as unknown as HTMLDialogElement;
    $element.set(fakeDialog);
    open({});
    await Promise.resolve();
    await Promise.resolve();
    expect(fakeDialog.showModal).toHaveBeenCalledOnce();
  });
});

describe("open after close", () => {
  it("keeps the new view when reopened within the close animation", async () => {
    const { open, close, $view, $element } = await import("@stores/modal.ts");
    $element.set({ close: vi.fn(), showModal: vi.fn() } as unknown as HTMLDialogElement);
    open({ view: { props: { first: true } } });
    close();
    open({ view: { props: { second: true } } });
    vi.advanceTimersByTime(500);
    expect($view.get().props).toEqual({ second: true });
  });

  it("does not carry the last modal's props into a quick reopen", async () => {
    const { open, close, $props, $element } = await import("@stores/modal.ts");
    $element.set({ close: vi.fn(), showModal: vi.fn() } as unknown as HTMLDialogElement);
    open({ props: { class: "c-modal--search", showCloseButton: false } });
    close();
    open({ props: { ariaLabel: "Wort vorschlagen" } });
    expect($props.get()).toMatchObject({
      ariaLabel: "Wort vorschlagen",
      class: "",
      showCloseButton: true,
    });
  });

  it("does not show a modal closed before its island hydrated", async () => {
    const { open, close, $element } = await import("@stores/modal.ts");
    $element.set(null);
    open({});
    await Promise.resolve();
    await Promise.resolve();
    close();
    const fakeDialog = { close: vi.fn(), showModal: vi.fn() } as unknown as HTMLDialogElement;
    $element.set(fakeDialog);
    expect(fakeDialog.showModal).not.toHaveBeenCalled();
  });

  it("shows the dialog once the modal island registers it", async () => {
    const { open, $element } = await import("@stores/modal.ts");
    $element.set(null);
    open({});
    await Promise.resolve();
    await Promise.resolve();
    const fakeDialog = { showModal: vi.fn() } as unknown as HTMLDialogElement;
    $element.set(fakeDialog);
    expect(fakeDialog.showModal).toHaveBeenCalledOnce();
  });
});

// ─── close ────────────────────────────────────────────────────────────────────

describe("close", () => {
  it("does not throw when no dialog element is registered", async () => {
    const { close, $element } = await import("@stores/modal.ts");
    $element.set(null);
    expect(() => close()).not.toThrow();
  });

  it("calls el.close() when a dialog element is registered", async () => {
    const { close, $element } = await import("@stores/modal.ts");
    const fakeDialog = { close: vi.fn() } as unknown as HTMLDialogElement;
    $element.set(fakeDialog);
    close();
    expect(fakeDialog.close).toHaveBeenCalledOnce();
  });
});

// ─── resetModal ───────────────────────────────────────────────────────────────

describe("resetModal", () => {
  it("resets $view and $props after 500 ms", async () => {
    const { resetModal, $view, $props } = await import("@stores/modal.ts");

    // put the store in a non-default state
    $view.set({ props: { foo: "bar" } });

    resetModal();
    // state has not changed yet
    expect($view.get().props).toEqual({ foo: "bar" });

    vi.advanceTimersByTime(500);

    expect($view.get()).toEqual({});
    expect($props.get().class).toBe(""); // back to default
  });

  it("skips setTimeout when window is undefined", async () => {
    const { resetModal, $view } = await import("@stores/modal.ts");
    $view.set({ props: { foo: "bar" } });
    vi.stubGlobal("window", undefined);
    try {
      resetModal();
      vi.advanceTimersByTime(600);
      // Store was NOT reset because the setTimeout branch was skipped
      expect($view.get().props).toEqual({ foo: "bar" });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
