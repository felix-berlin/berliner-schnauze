import ActiveFilters from "@components/search/ActiveFilters.vue";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";

import { state } from "./fixtures";

const meta = {
  areas: [{ key: "mitte", name: "Mitte" }],
  themes: [{ name: "Essen", slug: "essen" }],
};

const mountPills = (s = state(), m = meta) =>
  mount(ActiveFilters, { attachTo: document.body, props: { meta: m, state: s } });

afterEach(() => (document.body.innerHTML = ""));

describe("ActiveFilters", () => {
  it("renders nothing without a filter", () => {
    expect(mountPills().find(".c-active-filters").exists()).toBe(false);
  });

  it("emits the patch that clears exactly the clicked pill, for every filter kind", async () => {
    const w = mountPills(
      state({
        age: "u30",
        area: "mitte",
        berolinismus: true,
        content: ["audio", "bilder"],
        ends: "en",
        length: "kurz",
        letter: "A",
        often: "oft",
        pos: ["Verb", "Substantiv"],
        rhyme: "aal",
        starts: "ab",
        syllables: 4,
        themes: ["essen"],
        where: "ost",
      }),
    );
    const pills = w.findAll("[data-pill]");
    expect(pills.map((p) => p.text())).toEqual([
      "Buchstabe: A",
      "Wortart: Verb",
      "Wortart: Substantiv",
      "Thema: Essen",
      "Gebrauch: Oft",
      "Gebrauch: Eher Ost",
      "Bezirk: Mitte",
      "Alter: unter 30",
      "Inhalt: Anhören",
      "Inhalt: Bilder",
      "Beginnt mit: ab",
      "Endet auf: en",
      "Reimt sich auf: aal",
      "Silben: 4+",
      "Länge: kurz",
      "Nur: Berolinismen",
    ]);
    expect(w.find('button[aria-label="Filter entfernen: Wortart Verb"]').exists()).toBe(true);
    for (const p of pills) await p.trigger("click");

    const patches = w.emitted("update")!.map((e) => e[0]);
    expect(patches).toEqual([
      { letter: undefined },
      { pos: ["Substantiv"] },
      { pos: ["Verb"] },
      { themes: [] },
      { often: undefined },
      { where: undefined },
      { area: undefined },
      { age: undefined },
      { content: ["bilder"] },
      { content: ["audio"] },
      { starts: undefined },
      { ends: undefined },
      { rhyme: undefined },
      { syllables: undefined },
      { length: undefined },
      { berolinismus: false },
    ]);
  });

  it("falls back to the raw slug and key when meta does not know them", () => {
    const w = mountPills(state({ area: "unbekannt", themes: ["neu"] }));
    expect(w.findAll("[data-pill]").map((p) => p.text())).toEqual([
      "Thema: neu",
      "Bezirk: unbekannt",
    ]);
  });

  it("emits reset from the reset button", async () => {
    const w = mountPills(state({ letter: "A" }));
    await w.get(".reset").trigger("click");
    expect(w.emitted("reset")).toHaveLength(1);
  });

  it("hands focus to the pill that takes the removed one's place", async () => {
    const w = mountPills(state({ pos: ["Verb", "Substantiv"] }));
    await w.findAll("[data-pill]")[0]!.trigger("click");
    await flushPromises();
    expect(document.activeElement).toBe(w.findAll("[data-pill]")[0]!.element);
  });

  it("hands focus to the previous pill when the last one was removed", async () => {
    const w = mountPills(state({ pos: ["Verb", "Substantiv"] }));
    const click = w.findAll("[data-pill]")[1]!.trigger("click");
    await w.setProps({ state: state({ pos: ["Verb"] }) });
    await click;
    await flushPromises();
    expect(document.activeElement).toBe(w.findAll("[data-pill]")[0]!.element);
  });

  it("hands focus to the pill that is left when the first of two groups is removed", async () => {
    const w = mountPills(state({ letter: "A", pos: ["Verb"] }));
    const click = w.findAll("[data-pill]")[0]!.trigger("click");
    await w.setProps({ state: state({ pos: ["Verb"] }) });
    await click;
    await flushPromises();
    expect(document.activeElement).toBe(w.findAll("[data-pill]")[0]!.element);
  });
});
