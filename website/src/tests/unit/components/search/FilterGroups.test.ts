import FilterGroups from "@components/search/FilterGroups.vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import { meta, result, state } from "./fixtures";

type Props = InstanceType<typeof FilterGroups>["$props"];

const facets = result([]).facets;
const richMeta = {
  ...meta,
  areas: [{ key: "mitte", name: "Mitte" }],
  themes: [
    { name: "Essen", slug: "essen" },
    { name: "Arbeit", slug: "arbeit" },
  ],
};

const mountGroup = (group: Props["group"], s = state(), f: Props["facets"] = facets) =>
  mount(FilterGroups, { props: { facets: f, group, meta: richMeta, state: s } });

const byText = (w: ReturnType<typeof mountGroup>, text: string) =>
  w.findAll("button").find((b) => b.text().startsWith(text))!;

describe("FilterGroups", () => {
  it("letters: pressing toggles, empty letters are disabled unless selected, counts are labelled", async () => {
    const w = mountGroup("buchstabe", state({ letter: "B" }));
    const [a, ae, b] = w.findAll("button");
    expect(a!.text()).toBe("A2");
    expect(a!.attributes("aria-label")).toBe("A, 2 Wörter");
    expect(ae!.attributes("aria-label")).toBe("Ä, 1 Wort");
    expect(a!.attributes("aria-pressed")).toBe("false");
    // B has no hits but is the selected one: it stays clickable to be cleared.
    expect(b!.attributes("aria-pressed")).toBe("true");
    expect(b!.attributes("disabled")).toBeUndefined();
    await a!.trigger("click");
    await b!.trigger("click");
    expect(w.emitted("update")).toEqual([[{ letter: "A" }], [{ letter: undefined }]]);

    const none = mountGroup("buchstabe");
    expect(none.findAll("button")[2]!.attributes("disabled")).toBeDefined();
  });

  it("word types and themes toggle in and out of the selection", async () => {
    const w = mountGroup("wortart", state({ pos: ["Verb"] }));
    expect(byText(w, "Verb").attributes("aria-checked")).toBe("true");
    expect(byText(w, "Substantiv").attributes("aria-checked")).toBe("false");
    await byText(w, "Substantiv").trigger("click");
    await byText(w, "Verb").trigger("click");
    expect(w.emitted("update")).toEqual([[{ pos: ["Verb", "Substantiv"] }], [{ pos: [] }]]);

    const t = mountGroup("thema", state({ themes: ["essen"] }));
    expect(byText(t, "Essen").attributes("aria-checked")).toBe("true");
    await byText(t, "Arbeit").trigger("click");
    await byText(t, "Essen").trigger("click");
    expect(t.emitted("update")).toEqual([[{ themes: ["essen", "arbeit"] }], [{ themes: [] }]]);
  });

  it("content shows the facet count (0 when missing) and toggles", async () => {
    const f = { ...facets, content: { audio: 1234 } } as unknown as Props["facets"];
    const w = mountGroup("inhalt", state({ content: ["bilder"] }), f);
    expect(byText(w, "Anhören").get("small").text()).toBe("1.234");
    expect(byText(w, "Bilder").get("small").text()).toBe("0");
    expect(byText(w, "Bilder").attributes("aria-checked")).toBe("true");
    await byText(w, "Anhören").trigger("click");
    await byText(w, "Bilder").trigger("click");
    expect(w.emitted("update")).toEqual([[{ content: ["bilder", "audio"] }], [{ content: [] }]]);
  });

  it("word form: text fields trim, and an empty one clears the value", async () => {
    const w = mountGroup("wortform", state({ starts: "ab" }));
    const [starts, ends, rhyme] = w.findAll("input");
    expect(starts!.element.value).toBe("ab");
    expect(ends!.element.value).toBe("");
    await starts!.setValue("  ba ");
    await ends!.setValue("");
    await rhyme!.setValue("aal");
    expect(w.emitted("update")).toEqual([
      [{ starts: "ba" }],
      [{ ends: undefined }],
      [{ rhyme: "aal" }],
    ]);
  });

  it("word form: choice pills emit once, the active one does nothing", async () => {
    const w = mountGroup("wortform", state({ syllables: 2 }));
    expect(byText(w, "2").attributes("aria-pressed")).toBe("true");
    await byText(w, "2").trigger("click");
    expect(w.emitted("update")).toBeUndefined();
    await byText(w, "4+").trigger("click");
    await byText(w, "kurz").trigger("click");
    // The first pill of a fieldset is „Alle“ and clears.
    await w
      .findAll("button")
      .find((b) => b.text() === "Alle" && b.attributes("aria-pressed") === "false")!
      .trigger("click");
    expect(w.emitted("update")).toEqual([
      [{ syllables: 4 }],
      [{ length: "kurz" }],
      [{ syllables: undefined }],
    ]);
  });

  it("usage: area select and single choices", async () => {
    const w = mountGroup("gebrauch", state({ often: "oft" }));
    await w.get("select").setValue("mitte");
    await w.get("select").setValue("");
    await byText(w, "Eher Ost").trigger("click");
    await byText(w, "unter 30").trigger("click");
    expect(w.emitted("update")).toEqual([
      [{ area: "mitte" }],
      [{ area: undefined }],
      [{ where: "ost" }],
      [{ age: "u30" }],
    ]);
  });

  it("age options are unter 30 · 30 bis 49 · 50 bis 69 · ab 70", async () => {
    const w = mount(FilterGroups, { props: { facets, group: "gebrauch", meta, state: state() } });
    const age = w.findAll("fieldset").find((f) => f.get("legend").text() === "Altersgruppe")!;
    expect(age.findAll("button").map((b) => b.text())).toEqual([
      "Alle",
      "unter 30",
      "30 bis 49",
      "50 bis 69",
      "ab 70",
    ]);
    await age.findAll("button")[1]!.trigger("click");
    expect(w.emitted("update")).toEqual([[{ age: "u30" }]]);
  });
});
