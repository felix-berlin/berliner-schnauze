import SourcesField from "@components/SourcesField.vue";
import { newSourceRow, type SourceDraft } from "@lib/sources.ts";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { ref } from "vue";

// A parent holding the rows, like the forms do.
const mountField = (rows: SourceDraft[] = [], error?: string) => {
  const model = ref(rows);
  const w = mount(SourcesField, {
    props: {
      error,
      modelValue: model.value,
      "onUpdate:modelValue": (v: SourceDraft[]) => {
        model.value = v;
        void w.setProps({ modelValue: v });
      },
    },
  });
  return { model, w };
};

describe("SourcesField", () => {
  it("starts without rows, adds up to three and then hides the add button", async () => {
    const { model, w } = mountField();
    expect(w.findAll("input")).toHaveLength(0);
    for (let i = 0; i < 3; i++) await w.find("button.add").trigger("click");
    expect(model.value).toHaveLength(3);
    expect(w.findAll("input")).toHaveLength(6);
    expect(w.find("button.add").exists()).toBe(false);
  });

  it("labels each input with its row number, and the link input is a url input", () => {
    const { w } = mountField([newSourceRow(), newSourceRow()]);
    expect(w.findAll("label").map((l) => l.text())).toEqual([
      "Quelle 1: Text",
      "Quelle 1: Link",
      "Quelle 2: Text",
      "Quelle 2: Link",
    ]);
    expect(w.findAll("input[type=url]")).toHaveLength(2);
  });

  it("shows a row's error only after the visitor left the row, and links it to the link input", async () => {
    const row = { ...newSourceRow(), url: "javascript:alert(1)" };
    const { w } = mountField([row]);
    expect(w.find(".error").exists()).toBe(false);
    await w.find(".source").trigger("focusout");
    expect(w.find(".error").text()).toContain("http");
    const link = w.find("input[type=url]");
    expect(link.attributes("aria-invalid")).toBe("true");
    expect(link.attributes("aria-describedby")).toBe(w.find(".error").attributes("id"));
  });

  it("shows no error for a blank row or a fine one", async () => {
    const { w } = mountField([newSourceRow(), { ...newSourceRow(), text: "Book" }]);
    await w.findAll(".source")[0]!.trigger("focusout");
    await w.findAll(".source")[1]!.trigger("focusout");
    expect(w.find(".error").exists()).toBe(false);
  });

  it("removes the chosen row and shows the error from the form", async () => {
    const { model, w } = mountField(
      [
        { ...newSourceRow(), text: "eins" },
        { ...newSourceRow(), text: "zwei" },
      ],
      "Der Server sagt nein.",
    );
    expect(w.find("[role=alert]").text()).toBe("Der Server sagt nein.");
    await w.findAll("button.remove")[0]!.trigger("click");
    expect(model.value.map((r) => r.text)).toEqual(["zwei"]);
  });

  it("writes text and link into the row and removes it with the icon button in the plain layout", async () => {
    const model = ref<SourceDraft[]>([newSourceRow()]);
    const w = mount(SourcesField, {
      props: {
        modelValue: model.value,
        "onUpdate:modelValue": (v: SourceDraft[]) => void (model.value = v),
        plain: true,
      },
    });
    const [text, link] = w.findAll("input");
    await text!.setValue("Buch");
    await link!.setValue("https://example.org");
    expect(model.value[0]).toMatchObject({ text: "Buch", url: "https://example.org" });
    await w.find("button[aria-label='Quelle 1 entfernen']").trigger("click");
    expect(model.value).toEqual([]);
  });
});
