import { flushPromises, mount } from "@vue/test-utils";
import { atom } from "nanostores";
import { beforeEach, describe, expect, it, vi } from "vitest";

const isPwaInstalled = atom(false);
const setDarkMode = vi.fn();

vi.mock("@components/DropdownPopover.vue", () => ({
  default: {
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

vi.mock("@stores/installApp.ts", () => ({ $isPwaInstalled: isPwaInstalled }));

vi.mock("@stores/darkMode.ts", async () => {
  const { atom: a } = await import("nanostores");
  return { $isDarkMode: a<boolean | null>(null), setDarkMode };
});

const menuItems = [
  { description: "Alle Wörter von A bis Z", link: "/wort", title: "Wort Index" },
  {
    description: "Berlinerisch lernen, Karte für Karte",
    link: "/anki",
    title: "Anki-Karteikarten",
  },
  { link: "/wort-vorschlagen", title: "Wort vorschlagen" },
  { link: "/changelog", title: "Was ist neu?" },
];

const mountMenu = async () => {
  const MainMenu = (await import("@components/header/MainMenu.vue")).default;
  return mount(MainMenu, { props: { menuItems } });
};

describe("MainMenu.vue", () => {
  beforeEach(() => {
    isPwaInstalled.set(false);
    setDarkMode.mockClear();
  });

  it("renders items with a description as discover cards", async () => {
    const wrapper = await mountMenu();
    // Discover cards are the links with a title/description block (spans); plain links hold icon + text.
    const cards = wrapper.findAll("nav a").filter((a) => a.find("span").exists());
    expect(cards.map((c) => c.attributes("href"))).toEqual(["/wort", "/anki"]);
    expect(cards[0]?.text()).toContain("Alle Wörter von A bis Z");
  });

  it("drops the discover column when no CMS item has a description", async () => {
    const MainMenu = (await import("@components/header/MainMenu.vue")).default;
    const wrapper = mount(MainMenu, {
      props: { menuItems: [{ link: "/unterstuetzen", title: "Spenden" }] },
    });
    expect(wrapper.text()).not.toContain("Entdecken");
  });

  it("tags only the Anki entry as new", async () => {
    const wrapper = await mountMenu();
    const tags = wrapper.findAll("nav span").filter((t) => t.text() === "Neu");
    expect(tags).toHaveLength(1);
    expect(wrapper.find("a[href='/anki']").text()).toContain("Neu");
  });

  it("splits the remaining links into Mitmachen and App groups", async () => {
    const wrapper = await mountMenu();
    const labels = wrapper.findAll("nav p").map((l) => l.text());
    expect(labels).toEqual(["Entdecken", "Mitmachen", "App"]);
    const links = wrapper
      .findAll("nav a")
      .filter((a) => !a.find("span").exists())
      .map((l) => l.attributes("href"));
    expect(links).toEqual(["/wort-vorschlagen", "/changelog"]);
  });

  it("renders the icon-only colour mode picker", async () => {
    const wrapper = await mountMenu();
    const picker = wrapper.findComponent({ name: "ColorModePicker" });
    expect(picker.props()).toMatchObject({ showLabels: false, source: "Main Menu" });
  });

  it("renders items without a known path without an icon", async () => {
    const MainMenu = (await import("@components/header/MainMenu.vue")).default;
    const wrapper = mount(MainMenu, {
      props: {
        menuItems: [
          { description: "Ohne Icon", link: "/unbekannt", title: "Unbekannt" },
          { link: "/auch-unbekannt", title: "Auch unbekannt" },
        ],
      },
    });
    expect(wrapper.find("a[href='/unbekannt'] span").element.children).toHaveLength(0);
    const plain = wrapper.find("a[href='/auch-unbekannt']");
    expect(plain.text()).toBe("Auch unbekannt");
    expect(plain.find("svg, [data-testid]").exists()).toBe(false);
  });

  it("renders an icon for every known menu path", async () => {
    const paths = [
      "/anki",
      "/changelog",
      "/games/berliner-oder-nicht",
      "/magazin",
      "/settings",
      "/unterstuetzen",
      "/wort",
      "/wort-vorschlagen",
    ];
    const MainMenu = (await import("@components/header/MainMenu.vue")).default;
    const wrapper = mount(MainMenu, {
      props: { menuItems: paths.map((link) => ({ link, title: link })) },
    });
    await vi.dynamicImportSettled();
    await flushPromises();
    for (const name of [
      "layers",
      "sparkles",
      "gamepad-2",
      "newspaper",
      "settings",
      "heart",
      "book-a",
      "message-square-plus",
    ]) {
      expect(wrapper.find(`[data-testid='icon-lucide-${name}']`).exists()).toBe(true);
    }
  });

  it("renders the install button with its label", async () => {
    const wrapper = await mountMenu();
    await vi.dynamicImportSettled();
    await flushPromises();
    const button = wrapper.find("nav .install-app");
    expect(button.text()).toContain("App installieren");
    expect(button.find("[data-testid='icon-lucide-download']").exists()).toBe(true);
  });

  it("hides the install bar once the app is installed", async () => {
    const wrapper = await mountMenu();
    expect(wrapper.text()).toContain("Mit der App bleibst Du");
    isPwaInstalled.set(true);
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).not.toContain("Mit der App bleibst Du");
  });
});
