import { enableAutoUnmount, flushPromises, mount } from "@vue/test-utils";
import { atom } from "nanostores";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const isPwaInstalled = atom(false);
const showInstallButton = atom(true);
const close = vi.fn();
const hide = vi.fn();

vi.mock("@components/DropdownPopover.vue", () => ({
  default: {
    emits: ["toggle"],
    methods: { close, hide },
    name: "DropdownPopover",
    template: '<div><slot :trigger-props="{}" /><slot name="panel" /></div>',
  },
}));

vi.mock("@components/MainMenuButton.vue", () => ({
  default: { name: "MainMenuButton", template: '<button type="button">Menü</button>' },
}));

// Synchronous factory: an async one races the lazy import() in MainMenu and lets the
// real InstallApp load. The Module tag makes defineAsyncComponent read `.default`.
vi.mock("@components/InstallApp.vue", () => ({
  [Symbol.toStringTag]: "Module",
  default: { name: "InstallApp", template: '<button class="install-app"><slot /></button>' },
}));

vi.mock("@stores/installApp.ts", () => ({
  $isPwaInstalled: isPwaInstalled,
  $showInstallButton: showInstallButton,
}));

vi.mock("@stores/darkMode.ts", async () => {
  const { atom: a } = await import("nanostores");
  return { $isDarkMode: a<boolean | null>(null), setDarkMode: vi.fn() };
});

const menuItems = [
  { description: "Alle Berliner Wörter", link: "/wort", title: "Wort-Index" },
  { description: "Das Spiel", link: "/games/berliner-oder-nicht", title: "Berliner oder nich?" },
  { description: "Karte für Karte", link: "/anki", title: "Anki-Karteikarten" },
  { link: "/wort-vorschlagen", title: "Wort vorschlagen" },
  { link: "/changelog", title: "Was ist neu?" },
];

const mountMenu = async (items = menuItems) => {
  const MainMenu = (await import("@components/header/MainMenu.vue")).default;
  const wrapper = mount(MainMenu, { attachTo: document.body, props: { menuItems: items } });
  await vi.dynamicImportSettled();
  await flushPromises();
  return wrapper;
};
type Menu = Awaited<ReturnType<typeof mountMenu>>;
const open = (wrapper: Menu, value = true) =>
  wrapper.findComponent({ name: "DropdownPopover" }).vm.$emit("toggle", value);
const press = (init: KeyboardEventInit, target: EventTarget = document.body) =>
  target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, ...init }));

enableAutoUnmount(afterEach); // the window key listener is per instance

describe("MainMenu.vue", () => {
  beforeEach(() => {
    isPwaInstalled.set(false);
    showInstallButton.set(true);
    vi.clearAllMocks();
    history.replaceState(null, "", "/");
  });
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("lists the alphabet as word index links with one tab stop", async () => {
    const letters = (await mountMenu()).findAll(".letters a");
    expect(letters).toHaveLength(26);
    expect(letters[0]!.attributes("href")).toBe("/wort?buchstabe=a");
    expect(letters.map((a) => a.attributes("tabindex")).filter((t) => t === "0")).toHaveLength(1);
  });

  it.each([
    ["ArrowRight", "B"],
    ["ArrowLeft", "Z"],
    ["End", "Z"],
    ["Home", "A"],
  ])("%s moves the letter focus", async (key, expected) => {
    const wrapper = await mountMenu();
    (wrapper.find(".letters a").element as HTMLElement).focus();
    await wrapper.find(".letters").trigger("keydown", { key });
    expect(document.activeElement?.textContent).toBe(expected);
    expect(document.activeElement?.getAttribute("tabindex")).toBe("0");
  });

  it("wraps around at both ends and ignores other keys", async () => {
    const wrapper = await mountMenu();
    const list = wrapper.find(".letters");
    await list.trigger("keydown", { key: "End" });
    await list.trigger("keydown", { key: "ArrowRight" });
    expect(document.activeElement?.textContent).toBe("A");
    await list.trigger("keydown", { key: "x" });
    expect(document.activeElement?.textContent).toBe("A");
  });

  it("shows entries with a description as headwords, in CMS order, a new one included", async () => {
    const wrapper = await mountMenu([
      ...menuItems,
      { description: "Frisch", link: "/neu", title: "Ganz neu" },
    ]);
    expect(wrapper.findAll(".words a").map((a) => a.attributes("href"))).toEqual([
      "/wort",
      "/games/berliner-oder-nicht",
      "/anki",
      "/neu",
    ]);
  });

  it("keeps the Neu tag with the last word and tags only Anki", async () => {
    const wrapper = await mountMenu();
    expect(wrapper.findAll(".tag")).toHaveLength(1);
    expect(wrapper.find("a[href='/anki'] .keep").text()).toBe("Anki-KarteikartenNeu");
    expect(wrapper.find("a[href='/games/berliner-oder-nicht'] .keep").text()).toBe("nich?");
  });

  it("makes the suggest entry a button and the rest text links", async () => {
    const wrapper = await mountMenu();
    expect(wrapper.find(".suggest").attributes("href")).toBe("/wort-vorschlagen");
    expect(wrapper.findAll(".links a").map((a) => a.attributes("href"))).toEqual(["/changelog"]);
  });

  it("keeps the alphabet and the look picker without any CMS entry", async () => {
    const wrapper = await mountMenu([]);
    expect(wrapper.find(".words").exists()).toBe(false);
    expect(wrapper.find(".suggest").exists()).toBe(false);
    expect(wrapper.findAll(".letters a")).toHaveLength(26);
    expect(wrapper.findComponent({ name: "ColorModePicker" }).props()).toMatchObject({
      source: "Main Menu",
    });
  });

  it("marks the current page only once the menu opens, sections below it too", async () => {
    history.replaceState(null, "", "/wort/schrippe");
    const wrapper = await mountMenu();
    expect(wrapper.find("[aria-current]").exists()).toBe(false);
    open(wrapper);
    await wrapper.vm.$nextTick();
    expect(wrapper.find(".words a[href='/wort']").attributes("aria-current")).toBe("true");
    history.replaceState(null, "", "/changelog");
    document.dispatchEvent(new Event("astro:page-load"));
    await wrapper.vm.$nextTick();
    expect(wrapper.find(".links a").attributes("aria-current")).toBe("page");
    expect(wrapper.find(".words a[href='/wort']").attributes("aria-current")).toBeUndefined();
  });

  it("closes before a navigation swaps the page", async () => {
    await mountMenu();
    document.dispatchEvent(new Event("astro:before-swap"));
    expect(hide).toHaveBeenCalledOnce();
  });

  it("closes on a link, not on other clicks", async () => {
    const wrapper = await mountMenu();
    await wrapper.find(".split").trigger("click");
    expect(close).not.toHaveBeenCalled();
    wrapper.find("nav a").element.addEventListener("click", (e) => e.preventDefault());
    await wrapper.find("nav a").trigger("click");
    expect(close).toHaveBeenCalledOnce();
  });

  it.each([{ key: "/" }, { ctrlKey: true, key: "k" }])(
    "closes for the search key %o only while open",
    async (init) => {
      const wrapper = await mountMenu();
      press(init);
      expect(close).not.toHaveBeenCalled();
      open(wrapper);
      press(init);
      expect(close).toHaveBeenCalledOnce();
    },
  );

  it("does not pull the focus back from a field that already took it", async () => {
    const wrapper = await mountMenu();
    open(wrapper);
    const field = document.createElement("input");
    document.body.append(field);
    field.focus();
    press({ key: "/" });
    expect(hide).toHaveBeenCalledOnce();
    expect(close).not.toHaveBeenCalled();
  });

  it("offers the install row only when the browser can and the app is missing", async () => {
    const wrapper = await mountMenu();
    expect(wrapper.find(".install-app").text()).toContain("App installieren");
    showInstallButton.set(false);
    await wrapper.vm.$nextTick();
    expect(wrapper.find(".install-app").exists()).toBe(false);
    showInstallButton.set(true);
    isPwaInstalled.set(true);
    await wrapper.vm.$nextTick();
    expect(wrapper.find(".install-app").exists()).toBe(false);
  });
});
