import type { DropdownPopoverProps } from "@components/DropdownPopover.vue";
import type { ComponentMountingOptions } from "@vue/test-utils";

import DropdownPopover from "@components/DropdownPopover.vue";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { h, nextTick } from "vue";

const mockShowPopover = vi.fn();
const mockHidePopover = vi.fn();

beforeEach(() => {
  HTMLElement.prototype.showPopover = mockShowPopover;
  HTMLElement.prototype.hidePopover = mockHidePopover;
});
afterEach(() => {
  vi.clearAllMocks();
  vi.useRealTimers();
});

// Helper: dispatch a ToggleEvent on the panel element
const openToggle = (wrapper: ReturnType<typeof mount>) =>
  wrapper
    .find("[popover]")
    .element.dispatchEvent(new ToggleEvent("toggle", { bubbles: false, newState: "open" }));

const closeToggle = (wrapper: ReturnType<typeof mount>) =>
  wrapper
    .find("[popover]")
    .element.dispatchEvent(new ToggleEvent("toggle", { bubbles: false, newState: "closed" }));

type DropdownMountOptions = Pick<
  ComponentMountingOptions<typeof DropdownPopover>,
  "attrs" | "attachTo" | "slots"
> & { props?: Partial<DropdownPopoverProps> };

const mountDropdown = (options: DropdownMountOptions = {}) =>
  mount(DropdownPopover, { ...options, props: { name: "test", theme: "bare", ...options.props } });

// Helper: mount with a default scoped slot that renders a button receiving triggerProps
const mountWithTrigger = (options: DropdownMountOptions = {}) =>
  mountDropdown({
    ...options,
    slots: {
      default: ({ triggerProps }) =>
        h("button", { ...triggerProps, "data-testid": "trigger-btn" }, "Open"),
      ...options.slots,
    },
  });

describe("DropdownPopover.vue", () => {
  // --- Structure ---

  it("renders a .c-dropdown-popover wrapper as the root element", () => {
    const wrapper = mountDropdown();
    expect(wrapper.find(".c-dropdown-popover").exists()).toBe(true);
  });

  it("renders a trigger span wrapping the default slot", () => {
    const wrapper = mountDropdown({
      slots: { default: "<span>label</span>" },
    });
    expect(wrapper.find("[data-slot] span").text()).toBe("label");
  });

  it("panel has popover='auto' attribute", () => {
    const wrapper = mountDropdown();
    expect(wrapper.find("[popover]").attributes("popover")).toBe("auto");
  });

  // --- Slot scope: triggerProps ---

  it("triggerProps.popovertarget matches panel id", () => {
    const wrapper = mountWithTrigger();
    const panelId = wrapper.find("[popover]").attributes("id");
    expect(wrapper.find("[data-testid=trigger-btn]").attributes("popovertarget")).toBe(panelId);
  });

  it("triggerProps.aria-controls matches panel id", () => {
    const wrapper = mountWithTrigger();
    const panelId = wrapper.find("[popover]").attributes("id");
    expect(wrapper.find("[data-testid=trigger-btn]").attributes("aria-controls")).toBe(panelId);
  });

  it("triggerProps.aria-expanded is 'false' initially", () => {
    const wrapper = mountWithTrigger();
    expect(wrapper.find("[data-testid=trigger-btn]").attributes("aria-expanded")).toBe("false");
  });

  it("triggerProps.aria-expanded becomes 'true' after toggle newState='open'", async () => {
    const wrapper = mountWithTrigger();
    openToggle(wrapper);
    await nextTick();
    expect(wrapper.find("[data-testid=trigger-btn]").attributes("aria-expanded")).toBe("true");
  });

  it("triggerProps.aria-expanded becomes 'false' after toggle newState='closed'", async () => {
    const wrapper = mountWithTrigger();
    openToggle(wrapper);
    await nextTick();
    closeToggle(wrapper);
    await nextTick();
    expect(wrapper.find("[data-testid=trigger-btn]").attributes("aria-expanded")).toBe("false");
  });

  // --- Anchor & positioning ---

  it("trigger span style contains anchor-name", () => {
    const wrapper = mountDropdown();
    expect(wrapper.find("span[data-slot]").attributes("style")).toContain("anchor-name:");
  });

  it("panel style contains position-anchor", () => {
    const wrapper = mountDropdown();
    expect(wrapper.find("[popover]").attributes("style")).toContain("position-anchor:");
  });

  it("anchor-name on trigger matches position-anchor fallback on panel", () => {
    const wrapper = mountDropdown();
    const triggerStyle = wrapper.find("span[data-slot]").attributes("style") ?? "";
    const panelStyle = wrapper.find("[popover]").attributes("style") ?? "";
    const anchorName = triggerStyle.match(/anchor-name:\s*([^;]+)/)?.[1]?.trim();
    expect(anchorName).toBeTruthy();
    expect(panelStyle).toContain(`position-anchor: var(--dropdown-popover-anchor, ${anchorName})`);
  });

  // --- Props: placement, theme ---

  it("puts every placement into data-variant", () => {
    for (const placement of ["bottom-start", "bottom-end", "top-end"] as const) {
      const wrapper = mountDropdown({ props: { placement } });
      expect(wrapper.find(`.c-dropdown-popover[data-variant='${placement} bare']`).exists()).toBe(
        true,
      );
    }
  });

  it("theme joins the placement in data-variant; the panel slot sits in .content[data-slot]", async () => {
    const wrapper = mountWithTrigger({
      props: { name: "t", theme: "nav" },
      slots: { panel: () => h("p", { class: "item" }, "Eintrag") },
    });
    expect(wrapper.find(".c-dropdown-popover").attributes("data-variant")).toBe("bottom-start nav");
    openToggle(wrapper);
    await nextTick();
    expect(wrapper.find(".panel > .content[data-slot] > .item").text()).toBe("Eintrag");
  });

  // --- $attrs ---

  it("inherited attrs land on outer .c-dropdown-popover wrapper, not trigger span", () => {
    const wrapper = mountDropdown({ attrs: { "data-custom": "yes" } });
    expect(wrapper.find(".c-dropdown-popover").attributes("data-custom")).toBe("yes");
    expect(wrapper.find("span[data-slot]").attributes("data-custom")).toBeUndefined();
  });

  // --- close() ---

  it("close() calls hidePopover and focuses first focusable element inside trigger", () => {
    const wrapper = mountWithTrigger({ attachTo: document.body });
    const btnEl = wrapper.find("[data-testid=trigger-btn]").element as HTMLElement;
    const focusSpy = vi.spyOn(btnEl, "focus");
    (wrapper.vm as InstanceType<typeof DropdownPopover>).close();
    expect(mockHidePopover).toHaveBeenCalledOnce();
    expect(focusSpy).toHaveBeenCalledOnce();
    wrapper.unmount();
  });

  // --- lazy panel content ---

  describe("lazy panel content", () => {
    it("panel slot is NOT rendered before first open", () => {
      const wrapper = mountDropdown({
        slots: { panel: '<button class="panel-item">Action</button>' },
      });
      expect(wrapper.find(".panel-item").exists()).toBe(false);
    });

    it("panel slot renders after first toggle to open", async () => {
      const wrapper = mountDropdown({
        slots: { panel: '<button class="panel-item">Action</button>' },
      });
      openToggle(wrapper);
      await nextTick();
      expect(wrapper.find(".panel-item").exists()).toBe(true);
    });

    it("panel slot is unmounted after close animation", async () => {
      vi.useFakeTimers();
      const wrapper = mountDropdown({
        slots: { panel: '<button class="panel-item">Action</button>' },
      });
      openToggle(wrapper);
      await nextTick();
      closeToggle(wrapper);
      await nextTick();
      // content stays during close animation
      expect(wrapper.find(".panel-item").exists()).toBe(true);
      vi.runAllTimers();
      await nextTick();
      expect(wrapper.find(".panel-item").exists()).toBe(false);
    });
  });

  // --- onToggle close: setTimeout false branch (line 137) ---

  it("setTimeout callback does not clear hasContent when dropdown was reopened within 150ms", async () => {
    vi.useFakeTimers();
    const wrapper = mountDropdown({
      slots: { panel: '<button class="panel-item">Action</button>' },
    });
    openToggle(wrapper);
    await nextTick();
    closeToggle(wrapper);
    await nextTick();
    openToggle(wrapper); // re-open before 150ms elapses
    await nextTick();
    vi.advanceTimersByTime(150); // timer fires: isOpen=true → skip clearing hasContent
    await nextTick();
    expect(wrapper.find(".panel-item").exists()).toBe(true);
  });

  // --- onToggle close: focus-stealing guard false branch (line 140) ---

  it("onToggle close skips focus-steal when activeElement is outside trigger and panel", async () => {
    const wrapper = mountDropdown({ attachTo: document.body });
    const external = document.createElement("button");
    document.body.appendChild(external);
    external.focus();
    openToggle(wrapper);
    await nextTick();
    closeToggle(wrapper);
    await nextTick();
    expect(document.activeElement).toBe(external);
    external.remove();
    wrapper.unmount();
  });

  it("onToggle close leaves focus on <body> after a click outside (no scroll jump)", async () => {
    const wrapper = mountWithTrigger({ attachTo: document.body });
    const focusSpy = vi.spyOn(wrapper.find("button").element, "focus");
    openToggle(wrapper);
    await nextTick();
    (document.activeElement as HTMLElement | null)?.blur();
    closeToggle(wrapper);
    await nextTick();
    expect(focusSpy).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  // --- close() fallback (line 190) ---

  it("close() focuses triggerEl directly when no focusable descendant inside trigger", () => {
    const wrapper = mountDropdown({
      attachTo: document.body,
      slots: { default: "<span>not focusable</span>" },
    });
    const triggerEl = wrapper.find("span[data-slot]").element as HTMLElement;
    const focusSpy = vi.spyOn(triggerEl, "focus");
    (wrapper.vm as InstanceType<typeof DropdownPopover>).close();
    expect(mockHidePopover).toHaveBeenCalledOnce();
    expect(focusSpy).toHaveBeenCalledOnce();
    wrapper.unmount();
  });

  // --- programmatic open and the toggle emit ---

  it("open() shows the popover; the panel content exists as soon as beforetoggle fires", async () => {
    const wrapper = mountWithTrigger({ slots: { panel: "<p>content</p>" } });
    (wrapper.vm as InstanceType<typeof DropdownPopover>).open();
    expect(mockShowPopover).toHaveBeenCalledOnce();
    expect(wrapper.find(".content").exists()).toBe(false);
    wrapper
      .find("[popover]")
      .element.dispatchEvent(new ToggleEvent("beforetoggle", { newState: "open" }));
    await nextTick();
    expect(wrapper.find(".content").text()).toBe("content");
  });

  it("emits toggle with the new state", () => {
    const wrapper = mountWithTrigger();
    openToggle(wrapper);
    closeToggle(wrapper);
    expect(wrapper.emitted("toggle")).toEqual([[true], [false]]);
  });
});
