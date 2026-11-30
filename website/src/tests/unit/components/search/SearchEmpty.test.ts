import SearchEmpty from "@components/search/SearchEmpty.vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import { entry } from "./fixtures";

const empty = (props: Partial<InstanceType<typeof SearchEmpty>["$props"]> = {}) =>
  mount(SearchEmpty, { props: { byFilters: false, q: "xyzzy", suggestions: [], ...props } });

describe("SearchEmpty", () => {
  it("nothing found for the query: names it, links the suggest form with the escaped query", () => {
    const w = empty({ q: "ä b&c" });
    expect(w.get("h2").text()).toBe("Nüscht jefunden für „ä b&c“");
    expect(w.get("a.action").attributes("href")).toBe(
      `/wort-vorschlagen?wort=${encodeURIComponent("ä b&c")}`,
    );
    expect(w.find(".maybe").exists()).toBe(false);
    expect(w.find("button.action").exists()).toBe(false);
  });

  it("offers up to three Meinste suggestions", () => {
    const suggestions = ["Aasen", "Wa", "Quarkwolke", "Zwiebelturm"].map((x) => entry(x));
    const links = empty({ suggestions }).findAll(".maybe a");
    expect(links.map((a) => a.text())).toEqual(["Aasen", "Wa", "Quarkwolke"]);
    expect(links[0]!.attributes("href")).toBe("/wort/aasen");
  });

  it("the meaning search button only exists with the Chrome AI and asks for it", async () => {
    const w = empty({ ai: true });
    await w.get("button.action").trigger("click");
    expect(w.emitted("ai")).toHaveLength(1);
  });

  it("because of the filters: offers the reset instead of the query copy", async () => {
    const w = empty({ byFilters: true });
    expect(w.get("h2").text()).toBe("Mit diesen Filtern: nüscht");
    expect(w.find("a.action").exists()).toBe(false);
    await w.get("button.action").trigger("click");
    expect(w.emitted("reset")).toHaveLength(1);
  });
});
