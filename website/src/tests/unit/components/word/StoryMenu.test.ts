import StoryMenu from "@components/word/StoryMenu.vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@utils/analytics", () => ({ trackEvent }));

import { nextTick } from "vue";

import { installPopover } from "../../helpers/popover.ts";

const mountMenu = (props: { reported?: boolean } = {}) =>
  mount(StoryMenu, { attachTo: document.body, props: { reported: false, storyId: "7", ...props } });
const trigger = (w: ReturnType<typeof mountMenu>) => w.find("button[aria-haspopup=menu]");
const items = (w: ReturnType<typeof mountMenu>) => w.findAll("[role=menuitem]");

let uninstall: () => void;
beforeEach(() => {
  uninstall = installPopover();
});
afterEach(() => {
  uninstall();
  document.body.innerHTML = "";
});
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("StoryMenu", () => {
  it("labels the trigger and starts closed", () => {
    const w = mountMenu();
    expect(trigger(w).attributes("aria-label")).toBe("Mehr zu dieser Jeschichte");
    expect(trigger(w).attributes("aria-expanded")).toBe("false");
    expect(trigger(w).attributes("aria-expanded")).toBe("false");
  });

  it("opens on Enter, focuses the first item and moves with the arrow keys", async () => {
    const w = mountMenu();
    await trigger(w).trigger("click");
    await settle();
    expect(trigger(w).attributes("aria-expanded")).toBe("true");
    expect(items(w).map((i) => i.text())).toEqual(["Link kopieren", "Melden"]);
    expect(document.activeElement).toBe(items(w)[0]!.element);
    await w.find("[role=menu]").trigger("keydown", { key: "ArrowDown" });
    expect(document.activeElement).toBe(items(w)[1]!.element);
    await w.find("[role=menu]").trigger("keydown", { key: "ArrowDown" });
    expect(document.activeElement).toBe(items(w)[0]!.element);
    await w.find("[role=menu]").trigger("keydown", { key: "ArrowUp" });
    expect(document.activeElement).toBe(items(w)[1]!.element);
  });

  it("opens from the trigger with ArrowDown on the first item and ArrowUp on the last", async () => {
    const w = mountMenu();
    await trigger(w).trigger("keydown", { key: "ArrowDown" });
    await settle();
    expect(document.activeElement).toBe(items(w)[0]!.element);
    await w.find("[role=menu]").trigger("keydown", { key: "Escape" });
    await settle();
    await trigger(w).trigger("keydown", { key: "ArrowUp" });
    await settle();
    expect(document.activeElement).toBe(items(w)[1]!.element);
  });

  it("ignores other keys on the trigger", async () => {
    const w = mountMenu();
    await trigger(w).trigger("keydown", { key: "a" });
    await settle();
    expect(trigger(w).attributes("aria-expanded")).toBe("false");
  });

  it("closes on Escape and gives the focus back to the trigger", async () => {
    const w = mountMenu();
    await trigger(w).trigger("click");
    await settle();
    await w.find("[role=menu]").trigger("keydown", { key: "Escape" });
    await settle();
    expect(trigger(w).attributes("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger(w).element);
  });

  it("closes on a click outside", async () => {
    const w = mountMenu();
    await trigger(w).trigger("click");
    await settle();
    document.body.click();
    await settle();
    expect(trigger(w).attributes("aria-expanded")).toBe("false");
  });

  it("emits copy and report and closes", async () => {
    const w = mountMenu();
    await trigger(w).trigger("click");
    await settle();
    await items(w)[0]!.trigger("click");
    await settle();
    expect(w.emitted("copy")).toHaveLength(1);
    expect(trigger(w).attributes("aria-expanded")).toBe("false");
    await trigger(w).trigger("click");
    await settle();
    await items(w)[1]!.trigger("click");
    expect(w.emitted("report")).toHaveLength(1);
  });

  it("shows Jemeldet as an aria-disabled item that does not emit", async () => {
    const w = mountMenu({ reported: true });
    await trigger(w).trigger("click");
    await settle();
    const item = items(w)[1]!;
    expect(item.text()).toBe("Jemeldet");
    expect(item.attributes("aria-disabled")).toBe("true");
    await item.trigger("click");
    expect(w.emitted("report")).toBeUndefined();
  });
});

describe("StoryMenu tracking", () => {
  it("tracks copy, not the opening of the report form", async () => {
    trackEvent.mockClear();
    const w = mountMenu();
    await trigger(w).trigger("click");
    await settle();
    await items(w)[0]!.trigger("click");
    await settle();
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Word", "Story copied", "");
    await trigger(w).trigger("click");
    await settle();
    await items(w)[1]!.trigger("click");
    expect(trackEvent).toHaveBeenCalledTimes(1);
  });
});
