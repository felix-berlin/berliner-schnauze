import WordLineMap from "@components/word/WordLineMap.vue";
import { buildLines } from "@lib/lineMap.ts";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

const words = (n: number, relation: string, prefix = "W") =>
  Array.from({ length: n }, (_, i) => ({
    label: `${prefix}${String(i + 1).padStart(2, "0")}`,
    relation,
    translation: `Uebersetzung ${i + 1}`,
    url: `/wort/${prefix}${i + 1}`.toLowerCase(),
  }));
const mountMap = (related: ReturnType<typeof words>) =>
  mount(WordLineMap, { props: { lines: buildLines(related) } });

describe("WordLineMap", () => {
  it("renders a single station as a solo line without a hub and without the sort hint", () => {
    const w = mountMap(words(1, "gleich"));
    expect(w.find(".plan").attributes("data-solo")).toBeDefined();
    expect(w.findAll("li.station")).toHaveLength(1);
    expect(w.text()).not.toContain("Alphabetisch sortiert");
    expect(w.find("[role=group]").attributes("aria-label")).toBe("Gleiche Bedeutung, 1 Wort");
  });

  it("shows the station name as a link, the first translation and ring parts as aria-hidden", () => {
    const w = mountMap(words(2, "gleich"));
    const first = w.findAll("li.station")[0]!;
    expect(first.find("a").attributes("href")).toBe("/wort/w1");
    expect(first.text()).toContain("Uebersetzung 1");
    expect(w.find("[role=group]").attributes("aria-label")).toBe("Gleiche Bedeutung, 2 Wörter");
    expect(w.find(".mark").attributes("aria-hidden")).toBe("true");
    expect(w.text()).toContain("Alphabetisch sortiert");
  });

  it("puts a text-only station in a span, not a link, and omits an empty translation", () => {
    const w = mountMap([{ label: "Nur Text", relation: "gleich" } as never]);
    const li = w.find("li.station");
    expect(li.find("a").exists()).toBe(false);
    expect(li.find(".name").text()).toBe("Nur Text");
    expect(li.find(".translation").exists()).toBe(false);
  });

  it("4 stations are one row", () => {
    const w = mountMap(words(4, "gleich"));
    expect(w.findAll("ul.stations")).toHaveLength(1);
    expect(w.find(".bend").exists()).toBe(false);
    expect(w.find("button.more").exists()).toBe(false);
  });

  it("8 stations are two rows joined by the bend, still no button", () => {
    const w = mountMap(words(8, "gleich"));
    expect(w.findAll("ul.stations").map((u) => u.findAll("li").length)).toEqual([4, 4]);
    expect(w.find(".bend").exists()).toBe(true);
    expect(w.find("button.more").exists()).toBe(false);
  });

  it("12 stations show 8 and an 'Alle 12 zeigen' button that opens the vertical list", async () => {
    const w = mountMap(words(12, "gleich"));
    expect(w.findAll("li.station")).toHaveLength(8);
    const more = w.find("button.more");
    expect(more.text()).toBe("Alle 12 zeigen");
    await more.trigger("click");
    expect(w.findAll("li.station")).toHaveLength(12);
    expect(w.find(".plan").attributes("data-open")).toBeDefined();
    expect(w.find(".bend").exists()).toBe(false);
    expect(w.find("button.more").exists()).toBe(false);
  });

  it("9 stations are the first one over the cap: 8 shown and the button", () => {
    const w = mountMap(words(9, "gleich"));
    expect(w.findAll("li.station")).toHaveLength(8);
    expect(w.find("button.more").text()).toBe("Alle 9 zeigen");
  });

  it("caps only the long line and counts every station in the button", async () => {
    const w = mountMap([...words(12, "gleich"), ...words(2, "gegenteil", "G")]);
    const rows = w.findAll(".row");
    expect(rows[0]!.findAll("li.station")).toHaveLength(8);
    expect(rows[1]!.findAll("li.station")).toHaveLength(2);
    expect(w.find("button.more").text()).toBe("Alle 14 zeigen");
    await w.find("button.more").trigger("click");
    expect(w.findAll("li.station")).toHaveLength(14);
    expect(w.find("button.more").exists()).toBe(false);
  });

  it("three types have a hub ring per line and one row per type in order", () => {
    const w = mountMap([
      ...words(2, "gleich", "G"),
      ...words(1, "gegenteil", "N"),
      ...words(3, "verwandt", "V"),
    ]);
    expect(w.find(".plan").attributes("data-solo")).toBeUndefined();
    const rows = w.findAll("[role=group]");
    expect(rows.map((r) => r.attributes("data-type"))).toEqual(["gleich", "gegenteil", "verwandt"]);
    expect(rows.map((r) => r.attributes("aria-label"))).toEqual([
      "Gleiche Bedeutung, 2 Wörter",
      "Gegenteil, 1 Wort",
      "Verwandt, 3 Wörter",
    ]);
  });
});
