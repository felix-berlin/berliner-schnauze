// @vitest-environment jsdom
import WordToc from "@components/word/WordToc.vue";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";

type SpyOptions = {
  getSectionId: (link: HTMLAnchorElement) => string | undefined;
  onActivate: (link: HTMLAnchorElement) => void;
};
const spy = vi.hoisted(() => ({ options: undefined as SpyOptions | undefined, stop: vi.fn() }));
vi.mock("@utils/scrollSpy", () => ({
  initScrollSpy: (options: SpyOptions) => {
    spy.options = options;
    return spy.stop;
  },
}));

const items = [
  { count: 3, id: "beispiele", label: "Beispiele" },
  { id: "fakten", label: "Fakten" },
  { id: "netz", label: "Netz" },
];

describe("WordToc", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.clearAllMocks();
  });

  it("marks the first entry current and shows counts only when given", () => {
    const w = mount(WordToc, { props: { items } });
    const links = w.findAll("a");
    expect(links[0]?.attributes("aria-current")).toBe("true");
    expect(links[1]?.attributes("aria-current")).toBeUndefined();
    expect(links[0]?.text()).toContain("3");
    expect(links[1]?.text()).toBe("Fakten");
  });

  it("marks an empty section with fehlt instead of a count", () => {
    const w = mount(WordToc, { props: { items: [{ id: "a", label: "A", missing: true }] } });
    expect(w.find("nav a").text()).toBe("Afehlt");
  });

  it("follows the scroll spy: active link and the finished entries before it", async () => {
    const scrollIntoView = vi.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoView;
    const w = mount(WordToc, { attachTo: document.body, props: { items } });
    const links = w.findAll("nav a");
    expect(spy.options?.getSectionId(links[2]!.element as HTMLAnchorElement)).toBe("netz");
    spy.options?.onActivate(links[2]!.element as HTMLAnchorElement);
    await w.vm.$nextTick();
    await w.vm.$nextTick();
    expect(links[2]?.attributes("aria-current")).toBe("true");
    expect(links[0]?.attributes("data-state")).toBe("done");
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest", inline: "nearest" });
  });

  it("keeps the current entry for a link without a hash", async () => {
    const w = mount(WordToc, { props: { items: [{ id: "a", label: "A" }] } });
    spy.options?.onActivate(document.createElement("a"));
    await w.vm.$nextTick();
    expect(w.find("nav a").attributes("aria-current")).toBe("true");
  });

  it("copes with no entries and stops the spy on unmount", () => {
    const w = mount(WordToc, { props: { items: [] } });
    expect(w.findAll("nav a")).toHaveLength(0);
    w.unmount();
    expect(spy.stop).toHaveBeenCalledTimes(1);
  });

  it("lists the gaps: a form entry jumps and opens its form, one without a form is disabled", () => {
    const w = mount(WordToc, {
      props: {
        gaps: [
          { contribute: "fact", id: "wissenswertes", text: "Erklärung", title: "Ergänzen A" },
          { id: "bedeutung", text: "Bald", title: "Ohne Formular" },
        ],
        items,
      },
    });
    expect(w.text()).toContain("Hier fehlt noch wat");
    const entry = w.find("[data-contribute]");
    expect(entry.attributes()).toMatchObject({ "data-contribute": "fact", href: "#wissenswertes" });
    expect(entry.attributes()).toHaveProperty("data-toc");
    expect(w.find("button[aria-disabled='true']").text()).toContain("Ohne Formular");
    expect(mount(WordToc, { props: { items } }).text()).not.toContain("Hier fehlt noch wat");
  });

  it("offers Teilen and Zitieren for WordActions, no Fehler melden", () => {
    const w = mount(WordToc, { props: { items } });
    expect(w.findAll("[data-word-action]").map((b) => b.attributes("data-word-action"))).toEqual([
      "share",
      "cite",
    ]);
    expect(w.text()).not.toContain("Fehler melden");
  });

  it("shows the Wort-Ausweis only after the head scrolled out above", async () => {
    let fire: (entries: Partial<IntersectionObserverEntry>[]) => void = () => {};
    globalThis.IntersectionObserver = class {
      constructor(cb: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        fire = cb;
      }
      observe() {}
      disconnect() {}
      unobserve() {}
      takeRecords() {
        return [];
      }
    } as unknown as typeof IntersectionObserver;
    const head = document.createElement("div");
    head.id = "bedeutung";
    document.body.append(head);
    const badge = { article: "die", pos: "Substantiv", said: 60, word: "Ab" };
    const w = mount(WordToc, { attachTo: document.body, props: { badge, items } });
    await w.vm.$nextTick();
    expect(w.find("[data-testid='word-badge']").exists()).toBe(false);
    fire([{ boundingClientRect: { top: -400 } as DOMRect, isIntersecting: false }]);
    await w.vm.$nextTick();
    const card = w.find("[data-testid='word-badge']");
    expect(card.text()).toContain("Ab, die");
    expect(card.text()).toContain("jesagt 60\u00a0%");
    // A = .-, B = -... : six symbols, the dashes three times as wide.
    expect(card.findAll("[data-sym]").map((i) => i.attributes("data-sym"))).toEqual([
      "dot",
      "dash",
      "dash",
      "dot",
      "dot",
      "dot",
    ]);
    fire([{ boundingClientRect: { top: 100 } as DOMRect, isIntersecting: false }]);
    await w.vm.$nextTick();
    expect(w.find("[data-testid='word-badge']").exists()).toBe(false);
  });
});
