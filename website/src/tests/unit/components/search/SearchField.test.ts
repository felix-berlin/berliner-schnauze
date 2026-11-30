import SearchField from "@components/search/SearchField.vue";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";

afterEach(() => (document.body.innerHTML = ""));

const mountField = (props: Record<string, unknown> = {}) =>
  mount(SearchField, {
    attachTo: document.body,
    props: { expanded: false, modelValue: "", ...props },
  });

describe("SearchField", () => {
  it("is a combobox wired to its list, with the slash hint while empty", () => {
    const w = mountField({ activeId: "treffer-aasen", expanded: true });
    const input = w.get("input");
    expect(input.attributes("role")).toBe("combobox");
    expect(input.attributes("aria-controls")).toBe("treffer");
    expect(input.attributes("aria-expanded")).toBe("true");
    expect(input.attributes("aria-activedescendant")).toBe("treffer-aasen");
    expect(w.get("label").attributes("for")).toBe(input.attributes("id"));
    expect(w.find("kbd.slash").exists()).toBe(true);
    expect(w.find(".clear").exists()).toBe(false);
    expect(w.find(".ai").exists()).toBe(false);
  });

  it("points at the KI list as well when it is shown, and at a custom list id", () => {
    expect(mountField({ aiList: true }).get("input").attributes("aria-controls")).toBe(
      "ki-treffer treffer",
    );
    const w = mountField({ list: "modal" });
    expect(w.get("input").attributes("id")).toBe("modal-feld");
    expect(w.get("input").attributes("aria-controls")).toBe("modal");
  });

  it("the clear button empties the model and returns focus to the field", async () => {
    const w = mountField({ modelValue: "aal" });
    expect(w.find("kbd.slash").exists()).toBe(false);
    await w.get(".clear").trigger("click");
    expect(w.emitted("update:modelValue")).toEqual([[""]]);
    expect(document.activeElement).toBe(w.get("input").element);
  });

  it("typing updates the model", async () => {
    const w = mountField();
    await w.get("input").setValue("schrippe");
    expect(w.emitted("update:modelValue")).toEqual([["schrippe"]]);
  });

  it("the KI button needs a query; it reports pressed state, click and warm-up", async () => {
    expect(mountField({ ai: true }).find(".ai").exists()).toBe(false);
    const w = mountField({ ai: true, aiPressed: true, modelValue: "Brötchen" });
    const ai = w.get(".ai");
    expect(ai.attributes("aria-pressed")).toBe("true");
    await ai.trigger("click");
    await ai.trigger("focus");
    await ai.trigger("pointerenter");
    expect(w.emitted("ai")).toHaveLength(1);
    expect(w.emitted("aiWarm")).toHaveLength(2);
    expect(mountField({ ai: true, modelValue: "x" }).get(".ai").attributes("aria-pressed")).toBe(
      "false",
    );
  });

  it("focusAi goes to the KI button, else to the field", () => {
    type Exposed = { focusAi: () => void };
    const withAi = mountField({ ai: true, modelValue: "x" });
    (withAi.vm as unknown as Exposed).focusAi();
    expect(document.activeElement).toBe(withAi.get(".ai").element);
    const without = mountField();
    (without.vm as unknown as Exposed).focusAi();
    expect(document.activeElement).toBe(without.get("input").element);
  });
});
