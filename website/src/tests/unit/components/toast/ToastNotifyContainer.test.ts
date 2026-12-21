import type { ToastOptions } from "@stores/toastNotify.ts";

import ToastNotifyContainer from "@components/toast/ToastNotifyContainer.vue";
import { $toastNotify, createToastNotify } from "@stores/toastNotify.ts";
import { mount } from "@vue/test-utils";
import { cleanStores } from "nanostores";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSSRApp, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";

const wide = ref(true);
vi.mock("@vueuse/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@vueuse/core")>()),
  useMediaQuery: () => wide,
}));

beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, "popover", {
    configurable: true,
    get() {
      return this.getAttribute("popover");
    },
    set(v) {
      this.setAttribute("popover", v);
    },
  });
  HTMLElement.prototype.showPopover = vi.fn();
  $toastNotify.set([]);
  sessionStorage.clear();
  wide.value = true;
});
afterEach(() => {
  cleanStores($toastNotify);
  delete (HTMLElement.prototype as { popover?: unknown }).popover;
  vi.restoreAllMocks();
});

const add = (title: string, over: Partial<ToastOptions> = {}) =>
  createToastNotify({ status: "info", title, ...over });

const mountStack = async () => {
  const wrapper = mount(ToastNotifyContainer, { attachTo: document.body });
  await nextTick();
  return wrapper;
};

const more = (wrapper: Awaited<ReturnType<typeof mountStack>>) => {
  const button = wrapper.findAll("button").find((b) => b.text().startsWith("+"));
  if (!button) throw new Error("no '+ n' button");
  return button;
};

const titles = (wrapper: Awaited<ReturnType<typeof mountStack>>) =>
  wrapper.findAll(".c-toast-notify").map((t) => t.find("p").text());

describe("ToastNotifyContainer.vue: live regions (SPEC F)", () => {
  it("has a labelled section with two live regions, present and empty from the start", async () => {
    const wrapper = await mountStack();
    const section = wrapper.get("section");
    expect(section.attributes("aria-label")).toBe("Benachrichtigungen");
    expect(section.attributes("popover")).toBe("manual");
    expect(wrapper.get('[aria-live="polite"]').element.children).toHaveLength(0);
    expect(wrapper.get('[aria-live="assertive"]').element.children).toHaveLength(0);
    wrapper.unmount();
  });

  it("opens its popover on mount and never takes the focus", async () => {
    const before = document.activeElement;
    const wrapper = await mountStack();
    expect(HTMLElement.prototype.showPopover).toHaveBeenCalledOnce();
    add("Hinweis");
    await nextTick();
    expect(document.activeElement).toBe(before);
    wrapper.unmount();
  });

  it("writes errors into the assertive region and the rest into the polite one", async () => {
    const wrapper = await mountStack();
    add("Fehler", { status: "error" });
    add("Warnung", { status: "warning" });
    add("Erledigt", { status: "success" });
    await nextTick();
    expect(wrapper.get('[aria-live="assertive"]').text()).toContain("Fehler");
    const polite = wrapper.get('[aria-live="polite"]').text();
    expect(polite).toContain("Warnung");
    expect(polite).toContain("Erledigt");
    expect(polite).not.toContain("Fehler");
    wrapper.unmount();
  });
});

describe("ToastNotifyContainer.vue: stack (SPEC D)", () => {
  it("stacks in arrival order, an error included (newest at the bottom)", async () => {
    const wrapper = await mountStack();
    add("Fehler", { status: "error" });
    add("Hinweis");
    await nextTick();
    expect(titles(wrapper)).toEqual(["Fehler", "Hinweis"]);
    wrapper.unmount();
  });

  it("keeps the place of a toast whose replacement changes its status", async () => {
    const wrapper = await mountStack();
    add("Senden", { id: "send", status: "info" });
    add("Hinweis");
    add("Nich jesendet", { id: "send", status: "error" });
    await nextTick();
    expect(titles(wrapper)).toEqual(["Nich jesendet", "Hinweis"]);
    wrapper.unmount();
  });

  it("desktop: shows the newest three, the rest behind '+ n weitere Meldungen'", async () => {
    const wrapper = await mountStack();
    for (const t of ["A", "B", "C", "D", "E"]) add(t);
    await nextTick();
    expect(wrapper.get("section").attributes("data-variant")).toBe("desktop");
    expect(titles(wrapper)).toEqual(["C", "D", "E"]);
    const button = more(wrapper);
    expect(button.text()).toBe("+ 2 weitere Meldungen");
    expect(button.attributes("aria-expanded")).toBe("false");
    wrapper.unmount();
  });

  it("uses the singular for one hidden toast", async () => {
    const wrapper = await mountStack();
    for (const t of ["A", "B", "C", "D"]) add(t);
    await nextTick();
    expect(more(wrapper).text()).toBe("+ 1 weitere Meldung");
    wrapper.unmount();
  });

  it("shows no '+ n' button up to three toasts", async () => {
    const wrapper = await mountStack();
    for (const t of ["A", "B", "C"]) add(t);
    await nextTick();
    expect(wrapper.findAll("button").some((b) => b.text().startsWith("+"))).toBe(false);
    wrapper.unmount();
  });

  it("mobile: shows only the newest, the button opens the older ones (aria-expanded)", async () => {
    wide.value = false;
    const wrapper = await mountStack();
    for (const t of ["A", "B", "C"]) add(t);
    await nextTick();
    expect(wrapper.get("section").attributes("data-variant")).toBe("mobile");
    expect(titles(wrapper)).toEqual(["C"]);
    const button = more(wrapper);
    expect(button.text()).toBe("+ 2 weitere Meldungen");

    await button.trigger("click");
    expect(button.attributes("aria-expanded")).toBe("true");
    expect(titles(wrapper)).toEqual(["A", "B", "C"]);

    await button.trigger("click");
    expect(titles(wrapper)).toEqual(["C"]);
    wrapper.unmount();
  });

  it("drops a success toast pushed behind '+ n' (it would never time out there)", async () => {
    wide.value = false;
    const wrapper = await mountStack();
    add("Erledigt", { status: "success" });
    add("Hinweis");
    await nextTick();
    expect($toastNotify.get().map((t) => t.title)).toEqual(["Hinweis"]);
    wrapper.unmount();
  });

  it("keeps hidden success toasts while the list is open", async () => {
    wide.value = false;
    const wrapper = await mountStack();
    add("A");
    add("B");
    await nextTick();
    await more(wrapper).trigger("click");
    add("Erledigt", { status: "success" });
    add("C");
    await nextTick();
    expect($toastNotify.get().map((t) => t.title)).toEqual(["A", "B", "Erledigt", "C"]);
    wrapper.unmount();
  });

  it("marks the opened list as expanded (it scrolls inside the viewport)", async () => {
    wide.value = false;
    const wrapper = await mountStack();
    add("A");
    add("B");
    await nextTick();
    await more(wrapper).trigger("click");
    expect(wrapper.get("section").attributes("data-state")).toBe("expanded");
    wrapper.unmount();
  });

  it("replaces a toast in place by id", async () => {
    const wrapper = await mountStack();
    add("Keene Verbindung", { id: "connection", status: "warning" });
    add("Other");
    await nextTick();
    add("Wieder online", { id: "connection", status: "success" });
    await nextTick();
    expect(titles(wrapper)).toEqual(["Wieder online", "Other"]);
    wrapper.unmount();
  });
});

describe("ToastNotifyContainer.vue: keyboard (SPEC E)", () => {
  it("Escape inside a toast closes the newest toast and hands the focus on", async () => {
    const wrapper = await mountStack();
    add("Older");
    add("Newest");
    await nextTick();
    // jsdom keeps a [popover] closed (showPopover is mocked), and a closed popover takes no focus.
    wrapper.get("section").element.removeAttribute("popover");
    const closeButtons = wrapper.findAll('button[aria-label="Schließen"]');
    (closeButtons[1]!.element as HTMLElement).focus();
    await closeButtons[1]!.trigger("keydown", { key: "Escape" });
    await nextTick();
    await nextTick();
    expect($toastNotify.get().map((t) => t.title)).toEqual(["Older"]);
    expect(document.activeElement).toBe(wrapper.find('button[aria-label="Schließen"]').element);
    wrapper.unmount();
  });

  it("Escape outside a toast (on the '+ n' button) closes nothing", async () => {
    const wrapper = await mountStack();
    for (const t of ["A", "B", "C", "D"]) add(t);
    await nextTick();
    await more(wrapper).trigger("keydown", { key: "Escape" });
    expect($toastNotify.get()).toHaveLength(4);
    wrapper.unmount();
  });

  it("closing an unfocused toast leaves the focus alone", async () => {
    const wrapper = await mountStack();
    add("A");
    await nextTick();
    await wrapper.get('button[aria-label="Schließen"]').trigger("click");
    await nextTick();
    expect($toastNotify.get()).toHaveLength(0);
    expect(document.activeElement).toBe(document.body);
    wrapper.unmount();
  });
  it("Escape on the last toast closes it with nothing left to focus", async () => {
    const wrapper = await mountStack();
    add("Only");
    await nextTick();
    wrapper.get("section").element.removeAttribute("popover");
    const button = wrapper.get('button[aria-label="Schließen"]');
    (button.element as HTMLElement).focus();
    await button.trigger("keydown", { key: "Escape" });
    await nextTick();
    await nextTick();
    expect($toastNotify.get()).toHaveLength(0);
    wrapper.unmount();
  });
});

describe("ToastNotifyContainer.vue: robustness", () => {
  it("logs and keeps going when showPopover throws", async () => {
    vi.mocked(HTMLElement.prototype.showPopover).mockImplementationOnce(() => {
      throw new Error("not supported");
    });
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const wrapper = await mountStack();
    expect(error).toHaveBeenCalledWith(
      "[ToastNotifyContainer] showPopover() failed:",
      expect.any(Error),
    );
    error.mockRestore();
    wrapper.unmount();
  });

  it("pins a leaving toast in place so the others can move up", async () => {
    const wrapper = mount(ToastNotifyContainer, {
      attachTo: document.body,
      global: { stubs: { transition: false, "transition-group": false } },
    });
    await nextTick();
    add("A");
    add("B");
    await nextTick();
    const leaving = wrapper.findAll(".c-toast-notify")[0]?.element as HTMLElement;
    $toastNotify.set($toastNotify.get().slice(1));
    await nextTick();
    expect(leaving.style.width).toBe("0px");
    expect(leaving.style.top).toBe("0px");
    wrapper.unmount();
  });
});

describe("hydration", () => {
  it("hydrates the empty server stack when a toast came before the island", async () => {
    const html = await renderToString(createSSRApp(ToastNotifyContainer));
    add("Nich alles verfügbar");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const host = document.createElement("div");
    host.innerHTML = html;
    document.body.append(host);
    const app = createSSRApp(ToastNotifyContainer);
    app.mount(host);
    await nextTick();
    expect(warn.mock.calls.flat().join(" ")).not.toMatch(/hydration/i);
    // After mount the toast shows.
    expect(host.querySelector(".stack")?.textContent).toContain("Nich alles verfügbar");
    app.unmount();
    host.remove();
  });
});
