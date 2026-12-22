// @vitest-environment jsdom
import type { TocItem } from "@lib/wordToc.ts";

import WordToc from "@components/word/WordToc.vue";
import { HEADER_TOGGLE_EVENT } from "@utils/headerScroll";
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

const items: TocItem[] = [
  { count: 3, id: "beispiele", label: "Beispiele" },
  { id: "wissenswertes", label: "Wissenswertes" },
  { id: "verwandt", label: "Verwandte Wörter" },
];
const slug = "testwort";

describe("WordToc", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.clearAllMocks();
  });

  it("marks the first entry current and shows counts only when given", () => {
    const w = mount(WordToc, { props: { items, slug } });
    const links = w.findAll("a");
    expect(links[0]?.attributes("aria-current")).toBe("true");
    expect(links[1]?.attributes("aria-current")).toBeUndefined();
    expect(links[0]?.text()).toContain("3");
    expect(links[1]?.text()).toBe("Wissenswertes");
  });

  it("marks an empty section with fehlt instead of a count", () => {
    const w = mount(WordToc, {
      props: { items: [{ id: "bedeutung", label: "Bedeutung", missing: true }], slug },
    });
    expect(w.find("nav a").text()).toBe("Bedeutungfehlt");
  });

  it("follows the scroll spy: active link and the finished entries before it", async () => {
    const scrollIntoView = vi.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoView;
    const w = mount(WordToc, { attachTo: document.body, props: { items, slug } });
    const links = w.findAll("nav a");
    expect(spy.options?.getSectionId(links[2]!.element as HTMLAnchorElement)).toBe("verwandt");
    spy.options?.onActivate(links[2]!.element as HTMLAnchorElement);
    await w.vm.$nextTick();
    await w.vm.$nextTick();
    expect(links[2]?.attributes("aria-current")).toBe("true");
    expect(links[0]?.attributes("data-state")).toBe("done");
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest", inline: "nearest" });
  });

  it("keeps the current entry for a link without a hash", async () => {
    const w = mount(WordToc, {
      props: { items: [{ id: "bedeutung", label: "Bedeutung" }], slug },
    });
    spy.options?.onActivate(document.createElement("a"));
    await w.vm.$nextTick();
    expect(w.find("nav a").attributes("aria-current")).toBe("true");
  });

  it("copes with no entries and stops the spy on unmount", () => {
    const w = mount(WordToc, { props: { items: [], slug } });
    expect(w.findAll("nav a")).toHaveLength(0);
    w.unmount();
    expect(spy.stop).toHaveBeenCalledTimes(1);
  });

  it("lists only working form entries and wires their section links", () => {
    const w = mount(WordToc, {
      props: {
        gaps: [
          { contribute: "fact", id: "wissenswertes", text: "Erklärung", title: "Ergänzen A" },
          { contribute: "example", id: "beispiele", text: "Satz", title: "Ergänzen B" },
        ],
        items,
        slug,
      },
    });
    expect(w.text()).toContain("Hier fehlt noch wat");
    const entry = w.find("[data-contribute]");
    expect(entry.attributes()).toMatchObject({ "data-contribute": "fact", href: "#wissenswertes" });
    expect(entry.attributes()).toHaveProperty("data-toc");
    expect(w.find('a[href="#beispiele"][data-contribute="example"]').exists()).toBe(true);
    expect(w.find("button[aria-disabled='true']").exists()).toBe(true);
    expect(mount(WordToc, { props: { items, slug } }).text()).not.toContain("Hier fehlt noch wat");
  });

  it("offers Teilen, Zitieren and the shared Mehr menu for WordActions", () => {
    const w = mount(WordToc, { props: { items, slug } });
    expect(w.findAll("[data-word-action]").map((b) => b.attributes("data-word-action"))).toEqual([
      "share",
      "cite",
      "menu",
    ]);
    expect(w.get('[data-word-action="menu"]').attributes("popovertarget")).toBe(
      "dropdown-word-actions-testwort",
    );
    expect(w.text()).toContain("Mehr");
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
    const w = mount(WordToc, { attachTo: document.body, props: { badge, items, slug } });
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

  it("tracks the sidebar rail top offset in --word-toc-top across scroll and resize", () => {
    const shell = document.createElement("article");
    shell.className = "o-word-v18";
    const toc = document.createElement("div");
    toc.className = "toc";
    shell.append(toc);
    document.body.append(shell);

    let top = 100;
    let height = 600;
    toc.style.insetBlockStart = "16px";
    toc.getBoundingClientRect = () => ({ height, top }) as DOMRect;

    const w = mount(WordToc, { attachTo: toc, props: { items, slug } });
    expect(toc.style.getPropertyValue("--word-toc-top")).toBe("100px");

    // Repeated read with identical top skips redundant writes; scrolling past the header clamps at stickyTop.
    window.dispatchEvent(new Event("scroll"));
    expect(toc.style.getPropertyValue("--word-toc-top")).toBe("100px");

    top = 4;
    window.dispatchEvent(new Event("scroll"));
    expect(toc.style.getPropertyValue("--word-toc-top")).toBe("16px");

    // Hidden rail (height 0, e.g. mobile or View Transition frame) leaves the property unchanged.
    top = 200;
    height = 0;
    window.dispatchEvent(new Event("resize"));
    expect(toc.style.getPropertyValue("--word-toc-top")).toBe("16px");
    w.unmount();
  });

  it("measures again when the site header comes or goes", async () => {
    const shell = document.createElement("article");
    shell.className = "o-word-v18";
    const toc = document.createElement("div");
    toc.className = "toc";
    shell.append(toc);
    document.body.append(shell);

    let top = 85; // header shown: offset 69 plus 16
    toc.style.insetBlockStart = "85px";
    toc.getBoundingClientRect = () => ({ height: 600, top }) as DOMRect;
    const w = mount(WordToc, { attachTo: toc, props: { items, slug } });
    await w.vm.$nextTick(); // the transitionend listener binds once the rail is found
    expect(toc.style.getPropertyValue("--word-toc-top")).toBe("85px");

    top = 16; // header hidden
    toc.style.insetBlockStart = "16px";
    window.dispatchEvent(new Event(HEADER_TOGGLE_EVENT));
    expect(toc.style.getPropertyValue("--word-toc-top")).toBe("16px");

    top = 85; // header back, at the end of the transition
    toc.style.insetBlockStart = "85px";
    toc.dispatchEvent(new Event("transitionend"));
    expect(toc.style.getPropertyValue("--word-toc-top")).toBe("85px");
    w.unmount();
    shell.remove();
  });
});
