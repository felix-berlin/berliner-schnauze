import type { Toast } from "@stores/toastNotify.ts";

import ToastNotify from "@components/toast/ToastNotify.vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick, ref } from "vue";

const reducedMotion = ref<"no-preference" | "reduce">("no-preference");
vi.mock("@vueuse/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@vueuse/core")>()),
  usePreferredReducedMotion: () => reducedMotion,
}));

const make = (over: Partial<Toast> = {}): Toast => ({
  key: "k1",
  rev: 0,
  status: "info",
  title: "Titel",
  ...over,
});

const mountToast = (toast: Toast) => mount(ToastNotify, { props: { toast } });
// The timeline is the toast's last, aria-hidden child (tests do not select part classes).
const timeline = (wrapper: ReturnType<typeof mountToast>) =>
  wrapper.find(":scope > span:last-child[aria-hidden='true']");

beforeEach(() => {
  vi.useFakeTimers();
  reducedMotion.value = "no-preference";
});
afterEach(() => {
  vi.useRealTimers();
});

describe("ToastNotify.vue: structure (SPEC B)", () => {
  it("renders title and text; no role on the toast itself (SPEC F)", () => {
    const wrapper = mountToast(make({ text: "Erklärung" }));
    expect(wrapper.text()).toContain("Titel");
    expect(wrapper.text()).toContain("Erklärung");
    expect(wrapper.attributes("role")).toBeUndefined();
    expect(wrapper.attributes("aria-live")).toBeUndefined();
  });

  it("gives the toast its view-transition name, and none by default", () => {
    expect(mountToast(make({ transitionName: "morph" })).attributes("style")).toContain(
      "view-transition-name: morph",
    );
    expect(mountToast(make()).attributes("style")).toBeUndefined();
  });

  it("marks a toast without text and actions as title-only", () => {
    expect(mountToast(make({ status: "success" })).attributes("data-variant")).toBe(
      "success title-only",
    );
    expect(mountToast(make({ text: "T" })).attributes("data-variant")).toBe("info");
  });

  it.each([
    ["error", undefined, "circle-x"],
    ["info", undefined, "info"],
    ["success", undefined, "circle-check"],
    ["warning", undefined, "triangle-alert"],
    ["warning", "offline", "wifi-off"],
    ["success", "online", "wifi"],
    ["info", "update", "rotate-cw"],
  ] as const)("status %s with icon %s shows %s", async (status, icon, name) => {
    const wrapper = mountToast(make({ icon, status }));
    await vi.dynamicImportSettled();
    await nextTick();
    expect(wrapper.find(`[data-testid="icon-lucide-${name}"]`).exists()).toBe(true);
  });

  it("has a close button labelled 'Schließen'", () => {
    const wrapper = mountToast(make());
    expect(wrapper.find('button[aria-label="Schließen"]').exists()).toBe(true);
  });

  it("drops the close button when a secondary action ('Später') is present", () => {
    const wrapper = mountToast(
      make({
        actions: [
          { label: "Neu laden", onClick: () => {} },
          { label: "Später", onClick: () => {}, secondary: true },
        ],
      }),
    );
    expect(wrapper.find('button[aria-label="Schließen"]').exists()).toBe(false);
    const buttons = wrapper.findAll("button");
    expect(buttons.map((b) => b.text())).toEqual(["Neu laden", "Später"]);
    expect(buttons[1]?.attributes("data-variant")).toBe("secondary");
  });

  it("closes first, then runs the action (a retry may show a new toast with the same id)", async () => {
    let closedBefore: unknown;
    const wrapper = mountToast(
      make({
        actions: [
          { label: "Nochmal versuchen", onClick: () => (closedBefore = wrapper.emitted("close")) },
        ],
      }),
    );
    await wrapper.get("button").trigger("click");
    expect(closedBefore).toHaveLength(1);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });

  it("closes via the close button", async () => {
    const wrapper = mountToast(make());
    await wrapper.get('button[aria-label="Schließen"]').trigger("click");
    expect(wrapper.emitted("close")).toHaveLength(1);
  });
});

describe("ToastNotify.vue: duration (SPEC E)", () => {
  it("a success toast closes after 4 s and shows the timeline", () => {
    const wrapper = mountToast(make({ status: "success" }));
    expect(timeline(wrapper).exists()).toBe(true);
    vi.advanceTimersByTime(3999);
    expect(wrapper.emitted("close")).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });

  it("closes after 6 s under reduced motion", () => {
    reducedMotion.value = "reduce";
    const wrapper = mountToast(make({ status: "success" }));
    vi.advanceTimersByTime(5999);
    expect(wrapper.emitted("close")).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });

  it.each(["error", "info", "warning"] as const)("a %s toast stays", (status) => {
    const wrapper = mountToast(make({ status }));
    vi.advanceTimersByTime(60_000);
    expect(wrapper.emitted("close")).toBeUndefined();
    expect(timeline(wrapper).exists()).toBe(false);
  });

  it("a success toast with an action stays", () => {
    const wrapper = mountToast(
      make({ actions: [{ label: "Go", onClick: () => {} }], status: "success" }),
    );
    vi.advanceTimersByTime(60_000);
    expect(wrapper.emitted("close")).toBeUndefined();
  });

  it("pauses while the pointer is on it and resumes with the remaining time", async () => {
    const wrapper = mountToast(make({ status: "success" }));
    vi.advanceTimersByTime(3000);
    await wrapper.trigger("mouseenter");
    expect(wrapper.attributes("data-state")).toBe("paused");
    vi.advanceTimersByTime(10_000);
    expect(wrapper.emitted("close")).toBeUndefined();
    await wrapper.trigger("mouseleave");
    vi.advanceTimersByTime(999);
    expect(wrapper.emitted("close")).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });

  it("pauses while the focus is inside and ignores focus moving between its buttons", async () => {
    const wrapper = mountToast(make({ status: "success" }));
    const close = wrapper.get("button").element;
    await wrapper.trigger("focusin");
    await wrapper.trigger("focusout", { relatedTarget: close });
    vi.advanceTimersByTime(10_000);
    expect(wrapper.emitted("close")).toBeUndefined();
    await wrapper.trigger("focusout", { relatedTarget: null });
    vi.advanceTimersByTime(4000);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });

  it("stays paused while hover and focus overlap and one of them ends", async () => {
    const wrapper = mountToast(make({ status: "success" }));
    await wrapper.trigger("mouseenter");
    await wrapper.trigger("focusin");
    await wrapper.trigger("mouseleave");
    vi.advanceTimersByTime(10_000);
    expect(wrapper.emitted("close")).toBeUndefined();
    await wrapper.trigger("mouseenter");
    await wrapper.trigger("focusout", { relatedTarget: null });
    vi.advanceTimersByTime(10_000);
    expect(wrapper.emitted("close")).toBeUndefined();
    await wrapper.trigger("mouseleave");
    vi.advanceTimersByTime(4000);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });

  it("gets its full time again when replaced in place (rev changes)", async () => {
    const wrapper = mountToast(make({ status: "success" }));
    vi.advanceTimersByTime(3000);
    await wrapper.setProps({ toast: make({ rev: 1, status: "success", title: "Neu" }) });
    vi.advanceTimersByTime(3999);
    expect(wrapper.emitted("close")).toBeUndefined();
    vi.advanceTimersByTime(1);
    expect(wrapper.emitted("close")).toHaveLength(1);
  });
});
