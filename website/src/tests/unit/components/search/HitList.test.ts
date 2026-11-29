import HitList from "@components/search/HitList.vue";
import { SCROLL_TO_TOP_EVENT } from "@utils/scrollToTop";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { hit } from "./fixtures";

const virtua = vi.hoisted(() => ({
  findItemIndex: vi.fn(() => 4),
  scrollToIndex: vi.fn(),
}));
vi.mock("virtua/vue", () => ({
  WindowVirtualizer: {
    data: () => ({ scrollOffset: 250 }),
    methods: virtua,
    props: ["data", "ssrCount"],
    template:
      '<div><template v-for="(d, i) in data" :key="i"><slot :item="d" :index="i" /></template></div>',
  },
}));

const rows = [
  { count: 1, kind: "letter" as const, letter: "A" },
  { hit: hit("Aasen"), kind: "hit" as const },
  { count: 1234, kind: "letter" as const, letter: "B" },
  { kind: "divider" as const, label: "Klingt ähnlich" as const },
  { hit: hit("Bammel"), kind: "hit" as const },
];

// Every list listens on window for the scroll-to-top signal: leave none behind for the next test.
const mounted: { unmount: () => void }[] = [];
const unmountAll = () => mounted.splice(0).forEach((w) => w.unmount());
afterEach(unmountAll);

const mountList = () => {
  const w = mount(HitList, {
    props: {
      activeIndex: 4,
      q: "",
      rows,
      scope: {},
      ssrCount: 5,
      trendRanks: new Map([["aasen", 3]]),
      wotd: "bammel",
    },
  });
  mounted.push(w);
  return w;
};

describe("HitList", () => {
  it("renders letters with a singular/plural count, dividers and hit rows", () => {
    const w = mountList();
    expect(w.attributes("role")).toBe("listbox");
    const letters = w.findAll(".letter");
    expect(letters.map((l) => l.text().replace(/\s+/g, " "))).toEqual(["A1 Wort", "B1.234 Wörter"]);
    expect(w.get(".divider").text()).toBe("Klingt ähnlich");
    const options = w.findAll('[role="option"]');
    expect(options.map((o) => o.attributes("id"))).toEqual(["treffer-aasen", "treffer-bammel"]);
    // Only the row at activeIndex is selected.
    expect(options.map((o) => o.attributes("aria-selected"))).toEqual(["false", "true"]);
  });

  it("reports the row at the top of the viewport on scroll", async () => {
    const w = mountList();
    await w.trigger("scroll");
    expect(virtua.findItemIndex).toHaveBeenCalledWith(250);
    expect(w.emitted("top")).toEqual([[4]]);
  });

  it("scrollToIndex defaults to align nearest", () => {
    const w = mountList();
    const exposed = w.vm as unknown as { scrollToIndex: (i: number, o?: object) => void };
    exposed.scrollToIndex(2);
    exposed.scrollToIndex(3, { align: "start" });
    expect(virtua.scrollToIndex).toHaveBeenNthCalledWith(1, 2, { align: "nearest" });
    expect(virtua.scrollToIndex).toHaveBeenNthCalledWith(2, 3, { align: "start" });
  });

  describe("scroll to top fix-up", () => {
    let scrollTo: ReturnType<typeof vi.spyOn>;
    beforeEach(() => {
      scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    });
    afterEach(() => vi.restoreAllMocks());
    const start = () => window.dispatchEvent(new Event(SCROLL_TO_TOP_EVENT));
    const end = (scrollY: number) => {
      vi.spyOn(window, "scrollY", "get").mockReturnValue(scrollY);
      window.dispatchEvent(new Event("scrollend"));
    };

    it("jumps to the top when the smooth scroll ended short, once per scroll", () => {
      mountList();
      start();
      end(300);
      expect(scrollTo).toHaveBeenCalledTimes(1);
      expect(scrollTo).toHaveBeenLastCalledWith(0, 0);

      end(300); // not announced again: the one-shot listener is gone
      expect(scrollTo).toHaveBeenCalledTimes(1);
    });

    it("leaves a scroll that reached the top alone", () => {
      mountList();
      start();
      end(0);
      expect(scrollTo).not.toHaveBeenCalled();
    });

    it("does nothing without the announcement, and not after unmount", () => {
      mountList();
      end(300);
      expect(scrollTo).not.toHaveBeenCalled();

      start();
      unmountAll();
      end(300);
      start();
      end(300);
      expect(scrollTo).not.toHaveBeenCalled();
    });
  });
});
