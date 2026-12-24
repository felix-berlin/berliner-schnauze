import { emptyForm } from "@lib/vorschlag/form.ts";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { reactive } from "vue";

import { buttonByText } from "../helpers/dom.ts";

const THEMEN = [
  { name: "Essen", slug: "a" },
  { name: "Kiez", slug: "b" },
  { name: "Wetter", slug: "c" },
];
const ok = () => ({ json: async () => ({ themen: THEMEN }), ok: true, status: 200 }) as Response;

// The topics are cached in module state: a fresh import per test keeps the tests independent.
const mountMore = async (props: { open: boolean }, themen: string[] = []) => {
  const { default: VorschlagMore } = await import("@components/VorschlagMore.vue");
  const form = reactive({ ...emptyForm(), themen });
  return { form, w: mount(VorschlagMore, { props: { modelValue: form, ...props } }) };
};
const button = (w: Awaited<ReturnType<typeof mountMore>>["w"], text: string) =>
  w.findAll("button").find((b) => b.text() === text);

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(() => vi.unstubAllGlobals());

describe("VorschlagMore", () => {
  it("loads the topics once the section opens, and only once", async () => {
    vi.mocked(fetch).mockResolvedValue(ok());
    const { w } = await mountMore({ open: false });
    await flushPromises();
    expect(fetch).not.toHaveBeenCalled();
    await w.setProps({ open: true });
    await flushPromises();
    expect(fetch).toHaveBeenCalledExactlyOnceWith("/api/vorschlag-options");

    const { default: Again } = await import("@components/VorschlagMore.vue");
    mount(Again, { props: { modelValue: reactive(emptyForm()), open: true } });
    await flushPromises();
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("says when the topics fail and loads them again on request", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: false, status: 500 } as Response);
    const { w } = await mountMore({ open: true });
    await flushPromises();
    expect(w.text()).toContain("Die Themen konnten nicht geladen werden.");
    vi.mocked(fetch).mockResolvedValueOnce(ok());
    await button(w, "Nochmal laden")!.trigger("click");
    await flushPromises();
    expect(w.text()).not.toContain("Die Themen konnten nicht geladen werden.");
    expect(button(w, "Weitere Themen")).toBeDefined();
  });

  it("shows only the chosen topics until 'Weitere Themen' opens all", async () => {
    vi.mocked(fetch).mockResolvedValue(ok());
    const { w } = await mountMore({ open: true }, ["b"]);
    await flushPromises();
    const topics = () => w.findAll("input[type=checkbox]").map((i) => i.attributes("value"));
    expect(topics()).toEqual(["b"]);
    const more = button(w, "Weitere Themen")!;
    await more.trigger("click");
    expect(topics()).toEqual(["a", "b", "c"]);
    expect(more.attributes("aria-expanded")).toBe("true");
    expect(more.text()).toBe("Weniger Themen");
  });

  it("shows article and plural for a noun only, and a second click clears the pill", async () => {
    vi.mocked(fetch).mockResolvedValue(ok());
    const { form, w } = await mountMore({ open: false });
    const noun = w.find("input[value=noun]");
    await noun.setValue(true);
    expect(form.wordType).toBe("noun");
    expect(w.text()).toContain("Artikel");
    expect(w.text()).toContain("Plural");

    await w.find("input[value=die]").setValue(true);
    expect(form.article).toBe("die");
    await w.find("input[value=die]").trigger("click");
    expect(form.article).toBe("");

    await noun.trigger("click");
    expect(form.wordType).toBe("");
    expect(w.text()).not.toContain("Artikel");
  });

  it("writes the detail fields into the form and removes a row", async () => {
    vi.mocked(fetch).mockResolvedValue(ok());
    const { form, w } = await mountMore({ open: true });
    await flushPromises();
    await w.find("#vorschlag-spellings").setValue("Kiezkram, Kietzkram");
    await w.find("#vorschlag-origin").setValue("Aus dem Kiez.");
    await button(w, "Bedeutung hinzufügen")!.trigger("click");
    await button(w, "Beispiel hinzufügen")!.trigger("click");
    await w.find("input[value=noun]").setValue(true);
    await w.find("#vorschlag-plural").setValue("Kiezkräme");
    await button(w, "Weitere Themen")!.trigger("click");
    await w.find("input[value=a]").setValue(true);
    expect(form).toMatchObject({
      examples: [""],
      meanings: [""],
      origin: "Aus dem Kiez.",
      plural: "Kiezkräme",
      spellings: "Kiezkram, Kietzkram",
      themen: ["a"],
    });
    await w.find("button[aria-label='Weitere Bedeutungen 1 entfernen']").trigger("click");
    expect(form.meanings).toEqual([]);
  });

  it("does not ask twice while the topics are still loading", async () => {
    let resolve!: (res: Response) => void;
    vi.mocked(fetch).mockReturnValue(new Promise<Response>((r) => (resolve = r)));
    const { w } = await mountMore({ open: false });
    await w.setProps({ open: true });
    await w.setProps({ open: false });
    await w.setProps({ open: true });
    expect(fetch).toHaveBeenCalledOnce();
    resolve(ok());
    await flushPromises();
    expect(button(w, "Weitere Themen")).toBeDefined();
  });

  it("writes what is typed into the meaning and example rows to the form", async () => {
    const { form, w } = await mountMore({ open: false });
    const add = (label: string) => buttonByText(w, label);
    await add("Bedeutung hinzufügen").trigger("click");
    await add("Beispiel hinzufügen").trigger("click");
    await w.find("input[id$='-0']").setValue("Bedeutung eins");
    await w.find("textarea[id$='-0']").setValue("Ein Beispiel.");
    expect(form).toMatchObject({ examples: ["Ein Beispiel."], meanings: ["Bedeutung eins"] });
  });
});
