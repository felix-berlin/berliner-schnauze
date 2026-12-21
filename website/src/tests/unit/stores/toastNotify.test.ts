import {
  $toastNotify,
  autoCloses,
  createToastNotify,
  dismissToast,
  liveRegion,
  removeToast,
  splitStack,
  STACK_LIMIT,
} from "@stores/toastNotify";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const enablePopoverSupport = () => {
  Object.defineProperty(HTMLElement.prototype, "popover", {
    configurable: true,
    get() {
      return this.getAttribute("popover");
    },
    set(v) {
      this.setAttribute("popover", v);
    },
  });
};

beforeEach(() => {
  enablePopoverSupport();
  $toastNotify.set([]);
  sessionStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  delete (HTMLElement.prototype as { popover?: unknown }).popover;
});

describe("createToastNotify", () => {
  it("returns false and queues nothing without the Popover API", () => {
    delete (HTMLElement.prototype as { popover?: unknown }).popover;
    expect(createToastNotify({ status: "info", title: "A" })).toBe(false);
    expect($toastNotify.get()).toHaveLength(0);
  });

  it("appends: the newest toast is last (bottom of the stack)", () => {
    createToastNotify({ status: "info", title: "First" });
    createToastNotify({ status: "info", title: "Second" });
    expect($toastNotify.get().map((t) => t.title)).toEqual(["First", "Second"]);
    expect($toastNotify.get()[0]?.key).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("keeps every toast: older ones go behind '+ n', none is dropped", () => {
    for (const title of ["A", "B", "C", "D", "E"]) createToastNotify({ status: "info", title });
    expect($toastNotify.get()).toHaveLength(5);
  });

  describe("replace by id", () => {
    it("replaces a toast with the same id in place, keeping its key and position", () => {
      createToastNotify({ id: "connection", status: "warning", title: "Keene Verbindung" });
      createToastNotify({ status: "info", title: "Other" });
      const key = $toastNotify.get()[0]?.key;
      expect(key).toBeDefined();

      expect(
        createToastNotify({ id: "connection", status: "success", title: "Wieder online" }),
      ).toBe(true);

      const [first, second] = $toastNotify.get();
      expect(first).toMatchObject({ key, rev: 1, status: "success", title: "Wieder online" });
      expect(second?.title).toBe("Other");
      expect($toastNotify.get()).toHaveLength(2);
    });

    it("drops the replaced toast's options (no stale text or actions)", () => {
      createToastNotify({
        actions: [{ label: "Go", onClick: () => {} }],
        id: "x",
        status: "error",
        text: "Old",
        title: "Old",
      });
      createToastNotify({ id: "x", status: "success", title: "New" });
      const [toast] = $toastNotify.get();
      expect(toast).toMatchObject({ title: "New" });
      expect(toast?.text).toBeUndefined();
      expect(toast?.actions).toBeUndefined();
    });
  });

  describe("duplicate guard", () => {
    it("does not show the same id with the same content twice", () => {
      createToastNotify({ id: "update", status: "info", text: "T", title: "Neue Version is da" });
      expect(
        createToastNotify({ id: "update", status: "info", text: "T", title: "Neue Version is da" }),
      ).toBe(false);
      expect($toastNotify.get()).toHaveLength(1);
      expect($toastNotify.get()[0]?.rev).toBe(0);
    });

    it("does not show the same title and text twice when there is no id", () => {
      createToastNotify({ status: "error", text: "T", title: "Kopieren jeht nich" });
      expect(createToastNotify({ status: "error", text: "T", title: "Kopieren jeht nich" })).toBe(
        false,
      );
      expect($toastNotify.get()).toHaveLength(1);
    });

    it("does not show the same title and text twice across statuses or ids", () => {
      createToastNotify({ id: "a", status: "error", text: "T", title: "Gleich" });
      expect(createToastNotify({ status: "warning", text: "T", title: "Gleich" })).toBe(false);
      expect($toastNotify.get()).toHaveLength(1);
    });

    it("shows the same title with a different text", () => {
      createToastNotify({ status: "error", text: "One", title: "Cache klemmt" });
      createToastNotify({ status: "error", text: "Two", title: "Cache klemmt" });
      expect($toastNotify.get()).toHaveLength(2);
    });
  });

  describe("once per session", () => {
    it("shows a once-per-session toast only once, even after it was closed", () => {
      const options = {
        id: "browser-outdated",
        oncePerSession: true,
        status: "warning",
        title: "Browser is veraltet",
      } as const;
      expect(createToastNotify(options)).toBe(true);
      dismissToast("browser-outdated");
      expect(createToastNotify(options)).toBe(false);
      expect($toastNotify.get()).toHaveLength(0);
      expect(sessionStorage.getItem("toast-once:browser-outdated")).toBe("1");
    });

    it("keys by title when there is no id", () => {
      createToastNotify({ oncePerSession: true, status: "info", title: "Nich alles verfügbar" });
      expect(sessionStorage.getItem("toast-once:Nich alles verfügbar")).toBe("1");
    });

    it("with blocked sessionStorage shows it once per page load (memory fallback)", () => {
      vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("blocked");
      });
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("blocked");
      });
      const options = { oncePerSession: true, status: "info", title: "Blocked storage" } as const;
      expect(createToastNotify(options)).toBe(true);
      $toastNotify.set([]);
      expect(createToastNotify(options)).toBe(false);
    });
  });
});

describe("removeToast / dismissToast", () => {
  it("removes by internal key", () => {
    createToastNotify({ status: "info", title: "A" });
    createToastNotify({ status: "info", title: "B" });
    const [first] = $toastNotify.get();
    if (!first) throw new Error("expected first toast");
    removeToast(first.key);
    expect($toastNotify.get().map((t) => t.title)).toEqual(["B"]);
  });

  it("removes by caller id and ignores an id that is not shown", () => {
    createToastNotify({ id: "update", status: "info", title: "A" });
    dismissToast("nope");
    expect($toastNotify.get()).toHaveLength(1);
    dismissToast("update");
    expect($toastNotify.get()).toHaveLength(0);
  });
});

describe("autoCloses (duration per status, SPEC E)", () => {
  it.each([
    ["success", true],
    ["error", false],
    ["info", false],
    ["warning", false],
  ] as const)("%s without actions closes by itself: %s", (status, expected) => {
    expect(autoCloses({ status })).toBe(expected);
  });

  it("a success toast with an action stays", () => {
    expect(autoCloses({ actions: [{ label: "Go", onClick: () => {} }], status: "success" })).toBe(
      false,
    );
  });
});

describe("liveRegion (SPEC F)", () => {
  it("sends errors to the assertive region, everything else to the polite one", () => {
    expect(liveRegion("error")).toBe("assertive");
    expect(liveRegion("info")).toBe("polite");
    expect(liveRegion("warning")).toBe("polite");
    expect(liveRegion("success")).toBe("polite");
  });
});

describe("splitStack (SPEC D)", () => {
  const toasts = ["A", "B", "C", "D", "E"].map((title, i) => ({
    key: String(i),
    rev: 0,
    status: "info" as const,
    title,
  }));

  it("desktop shows the newest three and counts the rest", () => {
    const { hidden, shown } = splitStack(toasts, STACK_LIMIT.desktop);
    expect(hidden).toBe(2);
    expect(shown.map((t) => t.title)).toEqual(["C", "D", "E"]);
  });

  it("mobile shows only the newest", () => {
    const { hidden, shown } = splitStack(toasts, STACK_LIMIT.mobile);
    expect(hidden).toBe(4);
    expect(shown.map((t) => t.title)).toEqual(["E"]);
  });

  it("hides nothing below the limit", () => {
    expect(splitStack(toasts.slice(0, 2), STACK_LIMIT.desktop).hidden).toBe(0);
  });
});
