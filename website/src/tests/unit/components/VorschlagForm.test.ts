import VorschlagForm from "@components/VorschlagForm.vue";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, nextTick } from "vue";

vi.mock("@utils/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@lib/wordSuggest.ts", () => ({
  suggestWords: vi.fn(async () => [{ label: "Beispielwort", meaning: "", slug: "beispielwort" }]),
}));
vi.mock("@lib/vorschlag/offline.ts", () => ({ enqueue: vi.fn(async () => undefined) }));

const TurnStile = defineComponent({
  emits: ["token", "error"],
  methods: { reset() {} },
  mounted() {
    this.$emit("token", "test-token");
  },
  template: "<div />",
});

const mounted: VueWrapper[] = [];
const mountForm = (props: Record<string, unknown> = {}) => {
  const w = mount(VorschlagForm, {
    attachTo: document.body,
    global: { stubs: { TurnStile } },
    props: { view: "seite", ...props },
  });
  mounted.push(w);
  return w;
};
const field = (w: VueWrapper, label: string) =>
  w.find(
    `[id="${w
      .findAll("label")
      .find((l) => l.text() === label)
      ?.attributes("for")}"]`,
  );

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(() => {
  for (const w of mounted.splice(0)) w.unmount();
  vi.unstubAllGlobals();
});

describe("VorschlagForm", () => {
  it("asks for word and meaning only, without asterisks, and names the optional part", () => {
    const w = mountForm();
    expect(field(w, "Berliner Wort oder Redewendung").attributes("required")).toBeDefined();
    expect(field(w, "Bedeutung auf Hochdeutsch").attributes("required")).toBeDefined();
    expect(w.findAll("[required]")).toHaveLength(2);
    expect(w.text()).not.toContain("*");
    expect(w.text()).toContain("Wenn du mehr weißt");
    expect(w.text()).toContain("Alles hier ist freiwillig. Du kannst auch gleich abschicken.");
    expect(w.text()).toContain("Nur Wort und Bedeutung sind nötig.");
  });

  it("shows the error list with jump links when both required fields are empty", async () => {
    const w = mountForm();
    await w.find("form").trigger("submit");
    const alert = w.find("[role=alert]");
    expect(alert.text()).toContain("Zwei Angaben fehlen noch.");
    expect(w.text()).toContain("Gib das Berliner Wort ein.");
    expect(w.text()).toContain("Schreib kurz, was das Wort auf Hochdeutsch bedeutet.");
    expect(field(w, "Berliner Wort oder Redewendung").attributes("aria-invalid")).toBe("true");
    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
  });

  it("clears an error while the visitor types", async () => {
    const w = mountForm();
    await w.find("form").trigger("submit");
    await field(w, "Berliner Wort oder Redewendung").setValue("Beispiel");
    expect(w.text()).toContain("Eine Angabe fehlt noch.");
  });

  it("puts a word from the search into the field and says so", () => {
    const w = mountForm({ word: "Kiezkram" });
    expect((field(w, "Berliner Wort oder Redewendung").element as HTMLInputElement).value).toBe(
      "Kiezkram",
    );
    expect(w.text()).toContain("Aus deiner Suche übernommen.");
  });

  it("offers the draft of another word and opens it on request", async () => {
    sessionStorage.setItem(
      "vorschlag:draft",
      JSON.stringify({ meaning: "Bedeutung", word: "Schnurpse" }),
    );
    const w = mountForm({ word: "Neues" });
    expect(w.text()).toContain("Du hast noch einen Entwurf für Schnurpse.");
    await w
      .findAll("button")
      .find((b) => b.text() === "Entwurf öffnen")!
      .trigger("click");
    expect((field(w, "Berliner Wort oder Redewendung").element as HTMLInputElement).value).toBe(
      "Schnurpse",
    );
  });

  it("loads the draft of the same word and clears it on 'Leeren'", async () => {
    sessionStorage.setItem(
      "vorschlag:draft",
      JSON.stringify({ meaning: "Bedeutung", word: "Neues" }),
    );
    const w = mountForm({ word: "neues" });
    expect(w.text()).toContain("Dein Entwurf von vorhin.");
    await w
      .findAll("button")
      .find((b) => b.text() === "Leeren")!
      .trigger("click");
    expect(sessionStorage.getItem("vorschlag:draft")).toBeNull();
    expect((field(w, "Berliner Wort oder Redewendung").element as HTMLInputElement).value).toBe("");
  });

  it("empties every field on 'Leeren', not only word and meaning", async () => {
    sessionStorage.setItem(
      "vorschlag:draft",
      JSON.stringify({ meaning: "Bedeutung", origin: "Herkunftstext", word: "Neues" }),
    );
    const w = mountForm({ word: "neues" });
    await w
      .findAll("button")
      .find((b) => b.text() === "Leeren")!
      .trigger("click");
    expect((w.vm as unknown as { form: { origin: string } }).form?.origin ?? "").toBe("");
    expect(w.html()).not.toContain("Herkunftstext");
    expect(
      JSON.stringify(
        Object.values(w.findAll("textarea").map((t) => (t.element as HTMLTextAreaElement).value)),
      ),
    ).not.toContain("Herkunftstext");
  });

  it("shows the remembered details and forgets them on request", async () => {
    localStorage.setItem(
      "vorschlag:profile",
      JSON.stringify({ email: "a@example.org", name: "Platzhalter" }),
    );
    const w = mountForm();
    expect(w.text()).toContain("Name und E-Mail sind gespeichert");
    await w
      .findAll("button")
      .find((b) => b.text() === "Vergessen")!
      .trigger("click");
    expect(localStorage.getItem("vorschlag:profile")).toBeNull();
    expect(w.text()).toContain("In diesem Browser merken");
  });

  it("limits the further meanings to five rows", async () => {
    const w = mountForm();
    for (let i = 0; i < 7; i++) {
      const add = w.findAll("button").find((b) => b.text() === "Bedeutung hinzufügen");
      if (add) await add.trigger("click");
    }
    await nextTick();
    expect(w.findAll("button").some((b) => b.text() === "Bedeutung hinzufügen")).toBe(false);
  });

  it("sends the suggestion and clears the draft", async () => {
    vi.mocked(fetch).mockResolvedValue({
      json: async () => ({}),
      ok: true,
      status: 200,
    } as Response);
    const w = mountForm();
    await field(w, "Berliner Wort oder Redewendung").setValue("Beispielwort");
    await field(w, "Bedeutung auf Hochdeutsch").setValue("Bedeutung");
    await w.find("input").trigger("focusin");
    await flushPromises();
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(vi.mocked(fetch)).toHaveBeenCalledOnce();
    const init = vi.mocked(fetch).mock.calls[0]![1] as RequestInit;
    const body = JSON.parse(init.body as string);
    expect(body).toMatchObject({
      berlinerWord: "Beispielwort",
      translation: "Bedeutung",
      turnstileToken: "test-token",
    });
    expect(sessionStorage.getItem("vorschlag:draft")).toBeNull();
  });

  it.each([
    [true, "keeps"],
    [false, "does not keep"],
  ])("with 'merken' %s it %s name and e-mail after sending", async (remember) => {
    vi.mocked(fetch).mockResolvedValue({
      json: async () => ({}),
      ok: true,
      status: 200,
    } as Response);
    const w = mountForm();
    await field(w, "Berliner Wort oder Redewendung").setValue("Beispielwort");
    await field(w, "Bedeutung auf Hochdeutsch").setValue("Bedeutung");
    await field(w, "Name").setValue("Kalle");
    await field(w, "E-Mail").setValue("kalle@example.org");
    const tick = w.findAll("label").find((l) => l.text() === "In diesem Browser merken")!;
    await tick.find("input").setValue(remember);
    await w.find("input").trigger("focusin");
    await flushPromises();
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(vi.mocked(fetch)).toHaveBeenCalledOnce();
    const stored = localStorage.getItem("vorschlag:profile");
    if (remember)
      expect(JSON.parse(stored!)).toMatchObject({ email: "kalle@example.org", name: "Kalle" });
    else expect(stored).toBeNull();
  });

  it("does not bring a sent suggestion back as a draft when the form goes away", async () => {
    vi.mocked(fetch).mockResolvedValue({
      json: async () => ({}),
      ok: true,
      status: 200,
    } as Response);
    const w = mountForm();
    await field(w, "Berliner Wort oder Redewendung").setValue("Beispielwort");
    await field(w, "Bedeutung auf Hochdeutsch").setValue("Bedeutung");
    await w.find("input").trigger("focusin");
    await flushPromises();
    await w.find("form").trigger("submit");
    await flushPromises();
    w.unmount();
    mounted.splice(0);
    expect(sessionStorage.getItem("vorschlag:draft")).toBeNull();
  });
});
