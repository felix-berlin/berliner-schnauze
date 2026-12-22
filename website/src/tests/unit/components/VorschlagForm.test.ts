import VorschlagForm from "@components/VorschlagForm.vue";
import { enqueue } from "@lib/vorschlag/offline.ts";
import { closeVorschlag, openVorschlag } from "@lib/vorschlag/open.ts";
import { createToastNotify } from "@stores/toastNotify.ts";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, nextTick } from "vue";

vi.mock("@utils/analytics", () => ({ trackEvent: vi.fn() }));
vi.mock("@lib/wordSuggest.ts", () => ({
  suggestWords: vi.fn(async () => [{ label: "Beispielwort", meaning: "", slug: "beispielwort" }]),
}));
vi.mock("@lib/vorschlag/offline.ts", () => ({ enqueue: vi.fn(async () => undefined) }));
vi.mock("@lib/vorschlag/open.ts", async () => ({
  ...(await vi.importActual<object>("@lib/vorschlag/open.ts")),
  closeVorschlag: vi.fn(async ({ toToast }: { toToast?: () => void } = {}) => toToast?.()),
  openVorschlag: vi.fn(),
}));
vi.mock("@stores/toastNotify.ts", async () => ({
  ...(await vi.importActual<object>("@stores/toastNotify.ts")),
  createToastNotify: vi.fn(),
}));

const TurnStile = defineComponent({
  emits: ["token", "error"],
  methods: {
    reset() {
      this.$emit("token", "test-token");
    },
  },
  mounted() {
    this.$emit("token", "test-token");
  },
  template: "<div />",
});

const mounted: VueWrapper[] = [];
const mountForm = (props: Record<string, unknown> = {}, stubs = {}) => {
  const w = mount(VorschlagForm, {
    attachTo: document.body,
    global: { stubs: { TurnStile, ...stubs } },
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
  vi.mocked(createToastNotify).mockClear();
  vi.mocked(openVorschlag).mockClear();
});
afterEach(() => {
  for (const w of mounted.splice(0)) w.unmount();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const fillValid = async (w: VueWrapper) => {
  await field(w, "Berliner Wort oder Redewendung").setValue("Kiezkram");
  await field(w, "Bedeutung auf Hochdeutsch").setValue("Bedeutung");
};
// The captcha widget mounts on the first input inside the form and its stub hands out a token at once.
const withCaptcha = async (w: VueWrapper) => {
  await w.find("input").trigger("input");
  await flushPromises();
};
const toast = () => vi.mocked(createToastNotify).mock.calls.at(-1)![0];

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

  it("leaves no pending draft save behind once the form is gone", async () => {
    vi.useFakeTimers();
    const w = mountForm();
    await fillValid(w);
    mounted.pop()!.unmount();
    sessionStorage.clear();
    await vi.advanceTimersByTimeAsync(400);
    expect(sessionStorage.getItem("vorschlag:draft")).toBeNull();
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
    await w.find("input").trigger("input");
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
    await w.find("input").trigger("input");
    await flushPromises();
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(vi.mocked(fetch)).toHaveBeenCalledOnce();
    const stored = JSON.parse(localStorage.getItem("vorschlag:profile") ?? "null");
    expect(stored).toEqual(remember ? { email: "kalle@example.org", name: "Kalle" } : null);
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
    await w.find("input").trigger("input");
    await flushPromises();
    await w.find("form").trigger("submit");
    await flushPromises();
    w.unmount();
    mounted.splice(0);
    expect(sessionStorage.getItem("vorschlag:draft")).toBeNull();
  });

  it("emits close from the close button and from 'Abbrechen' in the modal", async () => {
    const w = mountForm({ view: "modal" });
    await w.find("button.close").trigger("click");
    await w
      .findAll("button")
      .find((b) => b.text() === "Abbrechen")!
      .trigger("click");
    expect(w.emitted("close")).toHaveLength(2);
  });

  it("moves focus to the field when a link of the error list is clicked", async () => {
    const w = mountForm();
    await w.find("form").trigger("submit");
    await w.find(".summary a").trigger("click");
    expect(document.activeElement).toBe(field(w, "Berliner Wort oder Redewendung").element);
  });

  it("keeps the example sentence in the form", async () => {
    const w = mountForm();
    const example = field(w, "Beispielsatz");
    await example.setValue("Das is Kiezkram.");
    expect((example.element as HTMLTextAreaElement).value).toBe("Das is Kiezkram.");
  });

  it("adds a source row after the sources item was opened", async () => {
    const w = mountForm();
    for (const item of w.findAll("details")) {
      (item.element as HTMLDetailsElement).open = true;
      await item.trigger("toggle");
    }
    await w.find(".c-sources-field .c-textlink").trigger("click");
    expect(w.findAll(".c-sources-field input")).toHaveLength(2);
  });

  it("opens 'Mehr zum Wort' for a preselected topic", () => {
    const w = mountForm({ thema: "essen" });
    expect(w.find("details[open]").exists()).toBe(true);
  });

  it("points to the word page when the typed word exists already", async () => {
    vi.useFakeTimers({ toFake: ["clearTimeout", "setTimeout"] });
    const w = mountForm();
    await field(w, "Berliner Wort oder Redewendung").setValue("Beispielwort");
    await vi.advanceTimersByTimeAsync(500);
    await flushPromises();
    expect(w.find(".duplicate").text()).toContain("Beispielwort steht schon im Wörterbuch");
    expect(w.find("a.c-button").attributes("href")).toBe("/wort/beispielwort");
  });

  it("loads the captcha with the first input, not when the form focuses its field itself", async () => {
    const w = mountForm();
    await w.find("input").trigger("focusin");
    expect(w.findComponent(TurnStile).exists()).toBe(false);
    await field(w, "Berliner Wort oder Redewendung").setValue("B");
    expect(w.findComponent(TurnStile).exists()).toBe(true);
  });

  it("loads the captcha when an earlier draft is opened: it may be sent without any input", async () => {
    const w = mountForm();
    await fillValid(w);
    w.unmount();
    mounted.splice(0);

    const other = mountForm({ word: "Anderes" });
    expect(other.findComponent(TurnStile).exists()).toBe(false);
    const open = other.findAll("button").find((b) => b.text() === "Entwurf öffnen")!;
    await open.trigger("click");
    expect(other.findComponent(TurnStile).exists()).toBe(true);

    // A sendable draft that is restored at the start needs it at once.
    other.unmount();
    mounted.splice(0);
    expect(mountForm().findComponent(TurnStile).exists()).toBe(true);
  });

  it("asks to try again when the captcha has no token yet", async () => {
    const w = mountForm({}, { TurnStile: true });
    await fillValid(w);
    await w.find("form").trigger("submit");
    expect(toast()).toMatchObject({ status: "info", title: "Moment noch" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("queues the suggestion when the request never arrives", async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError("offline"));
    const w = mountForm();
    await fillValid(w);
    await withCaptcha(w);
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(enqueue).toHaveBeenCalledOnce();
    expect(toast()).toMatchObject({ status: "info", title: "Vorschlag wartet" });
  });

  it("warns when the browser cannot keep a queued suggestion", async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError("offline"));
    vi.mocked(enqueue).mockRejectedValueOnce(new Error("blocked"));
    const w = mountForm();
    await fillValid(w);
    await withCaptcha(w);
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(toast().text).toContain("nicht zwischengespeichert");
  });

  it("shows the server's refusal without a retry button", async () => {
    vi.mocked(fetch).mockResolvedValue({
      json: async () => ({ error: "Zu viele Links." }),
      ok: false,
      status: 400,
    } as Response);
    const w = mountForm();
    await fillValid(w);
    await withCaptcha(w);
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(toast().actions).toEqual([]);
    expect(toast().text).toContain("Zu viele Links.");
  });

  it("offers 'Nochmal versuchen' after a server error and sends again with it", async () => {
    vi.mocked(fetch).mockResolvedValue({
      json: async () => ({}),
      ok: false,
      status: 500,
    } as Response);
    const w = mountForm();
    await fillValid(w);
    await withCaptcha(w);
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(toast().text).toContain("konnte nicht verschickt werden");
    toast().actions![0]!.onClick();
    await flushPromises();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("focuses the word field from 'Noch ein Wort' on the page", async () => {
    vi.mocked(fetch).mockResolvedValue({
      json: async () => ({}),
      ok: true,
      status: 200,
    } as Response);
    const w = mountForm();
    await fillValid(w);
    await withCaptcha(w);
    await w.find("form").trigger("submit");
    await flushPromises();
    (document.activeElement as HTMLElement | null)?.blur();
    toast().actions![0]!.onClick();
    expect(document.activeElement).toBe(field(w, "Berliner Wort oder Redewendung").element);
  });

  it("closes the modal into the toast and reopens it from 'Noch ein Wort'", async () => {
    vi.mocked(fetch).mockResolvedValue({
      json: async () => ({}),
      ok: true,
      status: 200,
    } as Response);
    const w = mountForm({ view: "modal" });
    await fillValid(w);
    await withCaptcha(w);
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(closeVorschlag).toHaveBeenCalledOnce();
    toast().actions![0]!.onClick();
    expect(openVorschlag).toHaveBeenCalledWith({ fromToast: true });
  });

  describe("with a visual viewport", () => {
    const viewport = Object.assign(new EventTarget(), { height: 800 });
    beforeEach(() => vi.stubGlobal("visualViewport", viewport));

    it("marks the form while the keyboard takes room and focuses the meaning on the page", async () => {
      const w = mountForm({ word: "Kiezkram" });
      await nextTick();
      expect(document.activeElement).toBe(field(w, "Bedeutung auf Hochdeutsch").element);
      expect(w.find("form").attributes("data-keyboard")).toBeUndefined();
      viewport.height = window.innerHeight - 300;
      viewport.dispatchEvent(new Event("resize"));
      await nextTick();
      expect(w.find("form").attributes("data-keyboard")).toBeDefined();
    });

    it("focuses the word field on the page when there is no word yet", async () => {
      const w = mountForm();
      await nextTick();
      expect(document.activeElement).toBe(field(w, "Berliner Wort oder Redewendung").element);
    });
  });
});
