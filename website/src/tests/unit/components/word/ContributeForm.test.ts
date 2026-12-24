import ContributeForm from "@components/word/ContributeForm.vue";
import { ownSubmissions } from "@lib/ownSubmissions.ts";
import { suggestWords } from "@lib/wordSuggest.ts";
import { openForm } from "@stores/contribute.ts";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type Component, defineComponent, nextTick } from "vue";

const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@utils/analytics", () => ({ trackEvent }));

vi.mock("@lib/wordSuggest.ts", () => ({
  suggestWords: vi.fn(async () => [
    { label: "Schusterjunge", meaning: "Roggenbrötchen", slug: "schusterjunge" },
    { label: "Schuster", meaning: "Handwerker", slug: "schuster" },
  ]),
}));

// The stub hands out a token right away, like Turnstile does once the check passed.
const TurnStile = defineComponent({
  emits: ["token", "error"],
  methods: { reset() {} },
  mounted() {
    this.$emit("token", "test-token");
  },
  template: "<div />",
});
const stubs = { BerlinerBaer: true, TurnStile };

type Props = { type: "error" | "example" | "fact" | "related" | "story"; word: string };
// Attached: jsdom only submits a form that is in the document.
const mounted: VueWrapper[] = [];
const mountForm = (type: Props["type"], testStubs: Record<string, Component | boolean> = stubs) => {
  const w = mount(ContributeForm, {
    attachTo: document.body,
    global: { stubs: testStubs },
    props: { type, word: "schrippe" },
  });
  mounted.push(w);
  return w;
};
const make = (type: Props["type"]) => mountForm(type);
const open = async (type: string) => {
  openForm.set(type);
  await nextTick();
  await flushPromises();
};
const byLabel = (w: VueWrapper, text: string) => {
  const label = w.findAll("label").find((l) => l.text().startsWith(text));
  if (!label) throw new Error(`no label ${text}`);
  return w.find(`[id="${label.attributes("for")}"]`);
};
const submit = (w: VueWrapper) => w.find("button[type=submit]");
const okResponse = (body: unknown = { ok: true }) => ({
  json: async () => body,
  ok: true,
  status: 201,
});

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  trackEvent.mockClear();
  localStorage.clear();
  openForm.set(null);
  fetchMock = vi.fn().mockResolvedValue(okResponse());
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  for (const w of mounted.splice(0)) w.unmount();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("ContributeForm states", () => {
  it("renders nothing while its type is not the open form", () => {
    expect(make("example").find("form").exists()).toBe(false);
  });

  it("opens when the store names its type and focuses the first field", async () => {
    const w = make("example");
    await open("example");
    expect(w.find("form").exists()).toBe(true);
    expect(document.activeElement).toBe(byLabel(w, "Satz uff Berlinerisch").element);
  });

  it("marks an e-mail the server would refuse, without sending", async () => {
    const w = make("error");
    await open("error");
    await byLabel(w, "Wat stimmt nich, und wat wär richtig?").setValue("Der Plural fehlt.");
    await byLabel(w, "Deine E-Mail").setValue("müller@web.de");
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(byLabel(w, "Deine E-Mail").attributes("aria-invalid")).toBe("true");
    expect(w.text()).toContain("Irgendwas läuft hier nicht");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("aria-disabled follows the required fields, never disabled", async () => {
    const w = make("example");
    await open("example");
    expect(submit(w).attributes("aria-disabled")).toBe("true");
    expect(submit(w).attributes("disabled")).toBeUndefined();
    await byLabel(w, "Satz uff Berlinerisch").setValue("   ");
    expect(submit(w).attributes("aria-disabled")).toBe("true");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Zwee Schrippen, bitte.");
    expect(submit(w).attributes("aria-disabled")).toBe("false");
  });

  it("opening a second form closes the first and keeps its input", async () => {
    const a = make("example");
    const b = make("fact");
    await open("example");
    await byLabel(a, "Satz uff Berlinerisch").setValue("Mein Satz");
    await open("fact");
    expect(a.find("form").exists()).toBe(false);
    expect(b.find("form").exists()).toBe(true);
    await open("example");
    expect(b.find("form").exists()).toBe(false);
    expect((byLabel(a, "Satz uff Berlinerisch").element as HTMLTextAreaElement).value).toBe(
      "Mein Satz",
    );
  });

  it("Abbrechen closes the form", async () => {
    const w = make("example");
    await open("example");
    await w
      .findAll("button")
      .find((b) => b.text() === "Abbrechen")!
      .trigger("click");
    expect(w.find("form").exists()).toBe(false);
    expect(openForm.get()).toBeNull();
  });

  it("shows the counter from 80 % of the limit; the live text changes on state changes only", async () => {
    const w = make("example");
    await open("example");
    const area = byLabel(w, "Satz uff Berlinerisch");
    await area.setValue("x".repeat(159));
    expect(w.text()).not.toContain("159 / 200");
    await area.setValue("x".repeat(160));
    expect(w.text()).toContain("160 / 200");
    const live = () => w.find("[aria-live=polite]");
    expect(w.find(".counter").attributes("aria-live")).toBeUndefined();
    expect(live().text()).toBe("Fast am Limit.");
    await area.setValue("x".repeat(170));
    expect(live().text()).toBe("Fast am Limit."); // another keystroke, same text: nothing new is announced
    await area.setValue("x".repeat(201));
    expect(live().text()).toBe("Ditt is zu lang.");
    await area.setValue("x");
    expect(live().text()).toBe("");
  });

  it("a TypeError is reported while online, an offline failure is not", async () => {
    const send = async () => {
      const w = make("example");
      await open("example");
      await byLabel(w, "Satz uff Berlinerisch").setValue("Satz");
      await submit(w).trigger("click");
      await flushPromises();
    };
    fetchMock.mockRejectedValue(new TypeError("boom"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    await send();
    expect(spy.mock.calls.flat().some((a) => a instanceof TypeError)).toBe(true);
    spy.mockClear();
    fetchMock.mockImplementation(async () => {
      // the connection drops while the request is in flight
      vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
      window.dispatchEvent(new Event("offline"));
      throw new TypeError("offline");
    });
    await send();
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it("over the limit keeps Absenden aria-disabled", async () => {
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("x".repeat(201));
    expect(submit(w).attributes("aria-disabled")).toBe("true");
  });
});

describe("ContributeForm sending", () => {
  it("a double click sends once and marks the button busy", async () => {
    let release!: (v: unknown) => void;
    fetchMock.mockReturnValue(new Promise((r) => (release = r)));
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Zwee Schrippen, bitte.");
    await submit(w).trigger("click");
    await submit(w).trigger("click");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(submit(w).attributes("aria-busy")).toBe("true");
    release(okResponse());
    await flushPromises();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("a failed request keeps the input and shows the error strip", async () => {
    fetchMock.mockResolvedValue({ json: async () => ({}), ok: false, status: 502 });
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Zwee Schrippen, bitte.");
    await submit(w).trigger("click");
    await flushPromises();
    const alert = w.find("[role=alert]");
    expect(alert.text()).toContain("Ditt hat nich jeklappt.");
    expect(alert.text()).toContain("Deine Eingaben sind noch da, versuch’s gleich nochmal.");
    expect((byLabel(w, "Satz uff Berlinerisch").element as HTMLTextAreaElement).value).toBe(
      "Zwee Schrippen, bitte.",
    );
    expect(submit(w).text()).toBe("Nochmal absenden");
    expect(submit(w).attributes("aria-busy")).toBe("false");
  });

  it("a network failure shows the same strip", async () => {
    fetchMock.mockRejectedValue(new TypeError("offline"));
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Satz");
    await submit(w).trigger("click");
    await flushPromises();
    expect(w.find("[role=alert]").exists()).toBe(true);
  });

  it("shows the server reason of a 400 under the strip", async () => {
    fetchMock.mockResolvedValue({
      json: async () => ({ field: "text", message: "Ditt is ein bisken zu lang." }),
      ok: false,
      status: 400,
    });
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Satz");
    await submit(w).trigger("click");
    await flushPromises();
    expect(w.find("[role=alert]").text()).toContain("Ditt is ein bisken zu lang.");
  });

  it("sends nothing and says so while the captcha has no token", async () => {
    const silent = defineComponent({ emits: ["token", "error"], template: "<div />" });
    const w = mountForm("example", { BerlinerBaer: true, TurnStile: silent });
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Satz");
    await submit(w).trigger("click");
    await flushPromises();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(w.find("[role=status]").text()).toContain(
      "Die Prüfung, ob du ein Mensch bist, läuft noch.",
    );
  });

  it("clicking a not yet ready button sends nothing and names the missing text", async () => {
    const w = make("example");
    await open("example");
    await submit(w).trigger("click");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(w.text()).toContain("Ohne Text wird dett nüscht.");
  });
});

describe("ContributeForm thanks", () => {
  const cases: [Props["type"], string][] = [
    ["example", "Beispiel"],
    ["story", "Jeschichte"],
    ["fact", "Eintrag"],
    ["related", "Vorschlag"],
  ];

  const fill = async (w: VueWrapper, type: Props["type"]) => {
    if (type === "example") await byLabel(w, "Satz uff Berlinerisch").setValue("Ein Satz");
    if (type === "story") await byLabel(w, "Deine Jeschichte").setValue("Eene Jeschichte");
    if (type === "fact") await byLabel(w, "Dein Text").setValue("Ein Fakt");
    if (type === "related") await byLabel(w, "Welchet Wort?").setValue("Semmel");
  };

  it.each(cases)("%s: thanks text names the %s", async (type, noun) => {
    fetchMock.mockResolvedValue(okResponse({ editKey: "k", ok: true }));
    const w = make(type);
    await open(type);
    await fill(w, type);
    await submit(w).trigger("click");
    await flushPromises();
    const status = w.find("[role=status]");
    expect(status.text()).toContain("Danke dir!");
    expect(status.text()).toContain("Ick kiek ma drüber.");
    expect(status.text()).toContain(
      `Dein ${noun} erscheint, sobald ick et jeprüft hab. Dit dauert meistens een paar Tage.`,
    );
    expect(w.find("form").exists()).toBe(false);
  });

  it("error report: own thanks text, no public promise", async () => {
    const w = make("error");
    await open("error");
    await byLabel(w, "Wat stimmt nich, und wat wär richtig?").setValue("Falsch");
    await submit(w).trigger("click");
    await flushPromises();
    const status = w.find("[role=status]");
    expect(status.text()).toContain("Danke für den Hinweis!");
    expect(status.text()).toContain("Wenn wat falsch is, wird’s korrigiert.");
    expect(status.text()).toContain("Deine Meldung is nirgends öffentlich zu sehen.");
  });

  it("„Noch wat ergänzen“ opens an empty form", async () => {
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Ein Satz");
    await submit(w).trigger("click");
    await flushPromises();
    await w
      .findAll("button")
      .find((b) => b.text() === "Noch wat ergänzen")!
      .trigger("click");
    await nextTick();
    expect(w.find("[role=status]").text()).toBe("");
    expect((byLabel(w, "Satz uff Berlinerisch").element as HTMLTextAreaElement).value).toBe("");
  });

  it("remembers a sent suggestion for the chip, a sent story leaves no edit key behind", async () => {
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Ein Satz");
    await byLabel(w, "Dein Name").setValue("Kalle");
    await submit(w).trigger("click");
    await flushPromises();
    expect(ownSubmissions("schrippe")).toMatchObject([{ preview: "Ein Satz", type: "example" }]);
    expect(localStorage.getItem("bs-own-submissions")).not.toContain("Kalle");

    fetchMock.mockResolvedValue(okResponse({ id: 42, ok: true }));
    const s = make("story");
    await open("story");
    await byLabel(s, "Deine Jeschichte").setValue("Eene Jeschichte");
    await submit(s).trigger("click");
    await flushPromises();
    expect(localStorage.getItem("bs-comment-keys")).toBeNull();
    expect(localStorage.getItem("bs-story-keys")).toBeNull();
  });
});

describe("ContributeForm own story", () => {
  it("keeps the edit key of a sent story for 5 minutes and announces the story", async () => {
    const sent = vi.fn();
    window.addEventListener("bs:story-sent", sent as EventListener);
    fetchMock.mockResolvedValue(okResponse({ editKey: "k".repeat(43), id: 42, ok: true }));
    const w = make("story");
    await open("story");
    await byLabel(w, "Deine Jeschichte").setValue("Eene Jeschichte");
    await submit(w).trigger("click");
    await flushPromises();
    window.removeEventListener("bs:story-sent", sent as EventListener);
    expect(JSON.parse(localStorage.getItem("bs-own-stories")!)).toMatchObject([
      { editKey: "k".repeat(43), id: "42", text: "Eene Jeschichte" },
    ]);
    expect((sent.mock.calls[0]![0] as CustomEvent).detail).toMatchObject({
      editKey: "k".repeat(43),
      id: "42",
      text: "Eene Jeschichte",
    });
  });
});

describe("ContributeForm requests", () => {
  const lastCall = () => {
    const [url, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit];
    return { body: JSON.parse(init.body as string), init, url };
  };

  it("example: /api/contribute with the exact body, optional fields omitted when empty", async () => {
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("  Zwee Schrippen, bitte. ");
    await submit(w).trigger("click");
    await flushPromises();
    const { body, init, url } = lastCall();
    expect(url).toBe("/api/contribute");
    expect(init.method).toBe("POST");
    expect(body).toEqual({
      text: "Zwee Schrippen, bitte.",
      turnstileToken: "test-token",
      type: "example",
      word: "schrippe",
    });
  });

  it("example: Hochdeutsch and name are sent when filled", async () => {
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Satz");
    await byLabel(w, "Uff Hochdeutsch").setValue("Satz hochdeutsch");
    await byLabel(w, "Dein Name").setValue("Kalle");
    await submit(w).trigger("click");
    await flushPromises();
    expect(lastCall().body).toMatchObject({ highdeutsch: "Satz hochdeutsch", name: "Kalle" });
  });

  it("fact: kind from the chips, default Herkunft", async () => {
    const w = make("fact");
    await open("fact");
    await byLabel(w, "Dein Text").setValue("Kommt von der Kerbe.");
    await w
      .findAll("button[aria-pressed]")
      .find((b) => b.text() === "Gebrauch heute")!
      .trigger("click");
    await submit(w).trigger("click");
    await flushPromises();
    expect(lastCall().url).toBe("/api/contribute");
    expect(lastCall().body).toEqual({
      kind: "gebrauch",
      text: "Kommt von der Kerbe.",
      turnstileToken: "test-token",
      type: "fact",
      word: "schrippe",
    });
  });

  it("related: free text goes to relatedText", async () => {
    const w = make("related");
    await open("related");
    await byLabel(w, "Welchet Wort?").setValue("Semmel");
    await submit(w).trigger("click");
    await flushPromises();
    expect(lastCall().body).toEqual({
      relatedText: "Semmel",
      relation: "gleich",
      turnstileToken: "test-token",
      type: "related",
      word: "schrippe",
    });
  });

  it("related: a picked dictionary word goes to relatedText too", async () => {
    const w = make("related");
    await open("related");
    await byLabel(w, "Welchet Wort?").setValue("Schuster");
    await flushPromises();
    const options = w.findAll("[role=option]");
    expect(options).toHaveLength(2);
    await options[0]!.trigger("click");
    await w
      .findAll("button[aria-pressed]")
      .find((b) => b.text() === "Gegenteil")!
      .trigger("click");
    await submit(w).trigger("click");
    await flushPromises();
    expect(lastCall().body).toMatchObject({ relatedText: "Schusterjunge", relation: "gegenteil" });
  });

  it("story: /api/stories with bezirk and name, no type field", async () => {
    fetchMock.mockResolvedValue(okResponse({ editKey: "k", ok: true }));
    const w = make("story");
    await open("story");
    await byLabel(w, "Deine Jeschichte").setValue("Oma hat Schrippen jeholt.");
    await (byLabel(w, "Wo wohnste?") as ReturnType<typeof byLabel>).setValue("pankow");
    await byLabel(w, "Dein Name").setValue("Kiezkind");
    await submit(w).trigger("click");
    await flushPromises();
    expect(lastCall().url).toBe("/api/stories");
    expect(lastCall().body).toEqual({
      bezirk: "pankow",
      name: "Kiezkind",
      text: "Oma hat Schrippen jeholt.",
      turnstileToken: "test-token",
      word: "schrippe",
    });
  });

  it("story: Bezirk select offers Keene Angabe, the 12 Bezirke and Nich aus Berlin", async () => {
    const w = make("story");
    await open("story");
    const labels = byLabel(w, "Wo wohnste?")
      .findAll("option")
      .map((o) => o.text());
    expect(labels).toHaveLength(14);
    expect(labels[0]).toBe("Keene Angabe");
    expect(labels.at(-1)).toBe("Nich aus Berlin");
  });

  it("error: /api/reports, Bedeutung preselected, no e-mail field when empty", async () => {
    const w = make("error");
    await open("error");
    await byLabel(w, "Wat stimmt nich, und wat wär richtig?").setValue("Stimmt nich.");
    await submit(w).trigger("click");
    await flushPromises();
    expect(lastCall().url).toBe("/api/reports");
    expect(lastCall().body).toEqual({
      kind: "meaning",
      text: "Stimmt nich.",
      turnstileToken: "test-token",
      word: "schrippe",
    });
    expect("email" in lastCall().body).toBe(false);
  });

  it("error: the e-mail is sent when given, as an email field", async () => {
    const w = make("error");
    await open("error");
    await byLabel(w, "Wat stimmt nich, und wat wär richtig?").setValue("Stimmt nich.");
    const mail = byLabel(w, "Deine E-Mail");
    expect(mail.attributes("type")).toBe("email");
    await mail.setValue("kalle@example.test");
    await submit(w).trigger("click");
    await flushPromises();
    expect(lastCall().body.email).toBe("kalle@example.test");
  });

  it("never logs the e-mail", async () => {
    const spies = (["log", "warn", "error", "info"] as const).map((m) => vi.spyOn(console, m));
    const w = make("error");
    await open("error");
    await byLabel(w, "Wat stimmt nich, und wat wär richtig?").setValue("Stimmt nich.");
    await byLabel(w, "Deine E-Mail").setValue("kalle@example.test");
    await submit(w).trigger("click");
    await flushPromises();
    for (const s of spies) expect(JSON.stringify(s.mock.calls)).not.toContain("kalle@example.test");
  });
});

describe("ContributeForm offline", () => {
  it("locks Absenden and says why, exactly as Spec §15", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Zwee Schrippen, bitte.");
    expect(w.text()).toContain(
      "Du bist offline. Abstimmen und Mitmachen jeht wieder, sobald du Netz hast.",
    );
    expect(submit(w).attributes("aria-disabled")).toBe("true");
    await submit(w).trigger("click");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reacts to the online and offline events", async () => {
    const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Satz");
    expect(submit(w).attributes("aria-disabled")).toBe("false");
    onLine.mockReturnValue(false);
    window.dispatchEvent(new Event("offline"));
    await nextTick();
    expect(submit(w).attributes("aria-disabled")).toBe("true");
    expect(w.text()).toContain("Du bist offline.");
    onLine.mockReturnValue(true);
    window.dispatchEvent(new Event("online"));
    await nextTick();
    expect(submit(w).attributes("aria-disabled")).toBe("false");
  });
});

describe("ContributeForm captcha timing", () => {
  it("a click before the token arrives sends once the token is there", async () => {
    const late = defineComponent({
      emits: ["token", "error"],
      methods: {
        issue() {
          this.$emit("token", "late-token");
        },
        reset() {},
      },
      template: "<div />",
    });
    const w = mountForm("example", { BerlinerBaer: true, TurnStile: late });
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Satz");
    await submit(w).trigger("click");
    expect(fetchMock).not.toHaveBeenCalled();
    (w.findComponent(late).vm as unknown as { issue: () => void }).issue();
    await flushPromises();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(
      JSON.parse((fetchMock.mock.calls[0] as [string, RequestInit])[1].body as string)
        .turnstileToken,
    ).toBe("late-token");
  });
});

describe("ContributeForm close and reopen", () => {
  const late = defineComponent({
    emits: ["token", "error"],
    methods: {
      issue(value = "tok") {
        this.$emit("token", value);
      },
      reset() {},
    },
    template: "<div />",
  });
  const issue = (w: VueWrapper, value?: string) =>
    (w.findComponent(late).vm as unknown as { issue: (v?: string) => void }).issue(value);
  const cancel = (w: VueWrapper) =>
    w
      .findAll("button")
      .find((b) => b.text() === "Abbrechen")!
      .trigger("click");

  it("a click before the token, cancel and reopen: the new widget's first token does not send", async () => {
    const w = mountForm("example", { BerlinerBaer: true, TurnStile: late });
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Satz");
    await submit(w).trigger("click");
    await cancel(w);
    await open("example");
    issue(w);
    await flushPromises();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(w.find("[role=status]").text()).toBe("");
  });

  it("closing by another form also drops the pending send", async () => {
    const w = mountForm("example", { BerlinerBaer: true, TurnStile: late });
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Satz");
    await submit(w).trigger("click");
    await open("fact");
    await open("example");
    issue(w);
    await flushPromises();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("a token from before the close is not reused after reopening", async () => {
    const w = mountForm("example", { BerlinerBaer: true, TurnStile: late });
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Satz");
    issue(w, "old-token");
    await cancel(w);
    await open("example");
    await submit(w).trigger("click");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(w.find("[role=status]").text()).toContain(
      "Die Prüfung, ob du ein Mensch bist, läuft noch.",
    );
  });

  it("cancel returns the focus to the first visible trigger", async () => {
    const hidden = document.createElement("button");
    hidden.dataset.contribute = "example";
    hidden.hidden = true;
    const shown = document.createElement("button");
    shown.dataset.contribute = "example";
    document.body.append(hidden, shown);
    const original = Element.prototype.checkVisibility;
    Element.prototype.checkVisibility = function (this: Element) {
      return !(this as HTMLElement).hidden;
    };
    const w = make("example");
    await open("example");
    await cancel(w);
    await nextTick();
    expect(document.activeElement).toBe(shown);
    Element.prototype.checkVisibility = original;
    hidden.remove();
    shown.remove();
  });
});

describe("ContributeForm errors", () => {
  const sendWith = async (
    type: Props["type"],
    response: unknown,
    fill?: (w: VueWrapper) => Promise<void>,
  ) => {
    fetchMock.mockResolvedValue(response);
    const w = make(type);
    await open(type);
    await byLabel(
      w,
      type === "error" ? "Wat stimmt nich, und wat wär richtig?" : "Satz uff Berlinerisch",
    ).setValue("Satz");
    await fill?.(w);
    await submit(w).trigger("click");
    await flushPromises();
    return w;
  };

  it("refused click marks the field aria-invalid and describes it with the error", async () => {
    const w = make("example");
    await open("example");
    await submit(w).trigger("click");
    const area = byLabel(w, "Satz uff Berlinerisch");
    expect(area.attributes("aria-invalid")).toBe("true");
    expect(area.attributes("aria-describedby")).toContain("error");
  });

  it.each([
    [403, "Captcha nicht bestanden"],
    [503, "Die Captcha-Prüfung ist gerade gestört, bitte versuch es später nochmal."],
    [429, "Zu viele Anfragen, versuch es später nochmal."],
  ])("%i shows the server's own text", async (status, error) => {
    const w = await sendWith("example", { json: async () => ({ error }), ok: false, status });
    expect(w.find("[role=alert]").text()).toContain(error);
    expect(submit(w).text()).toBe("Nochmal absenden");
  });

  it("429 without a body falls back to the generic rate-limit text", async () => {
    const w = await sendWith("example", {
      json: async () => {
        throw new Error("no json");
      },
      ok: false,
      status: 429,
    });
    expect(w.find("[role=alert]").text()).toContain("Ma langsam, Keule");
  });

  it("a 400 on the optional e-mail marks that field and moves the focus there", async () => {
    const w = await sendWith(
      "error",
      {
        json: async () => ({ field: "email", message: "Irgendwas läuft hier nicht" }),
        ok: false,
        status: 400,
      },
      async (f) => {
        await byLabel(f, "Deine E-Mail").setValue("kaputt");
      },
    );
    const mail = byLabel(w, "Deine E-Mail");
    expect(mail.attributes("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(mail.element);
    expect(w.text()).toContain("Irgendwas läuft hier nicht");
  });
});

describe("ContributeForm word picker keys and edge cases", () => {
  const combo = (w: VueWrapper) => byLabel(w, "Welchet Wort?");
  const press = async (w: VueWrapper, key: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key, ...init });
    combo(w).element.dispatchEvent(event);
    await nextTick();
    return event;
  };
  const typed = async (w: VueWrapper, text: string) => {
    await combo(w).setValue(text);
    await flushPromises();
  };
  const openRelated = async () => {
    const w = make("related");
    await open("related");
    return w;
  };
  const listbox = (w: VueWrapper) => w.find("[role=listbox]");

  it("walks the suggestions with the arrows (wrapping), takes one with Enter and does not submit", async () => {
    const w = await openRelated();
    await typed(w, "Schuster");
    expect(combo(w).attributes("aria-expanded")).toBe("true");
    expect(combo(w).attributes("aria-activedescendant")).toBeUndefined();
    expect((await press(w, "ArrowDown")).defaultPrevented).toBe(true);
    expect(w.findAll("[role=option]")[0]!.attributes("aria-selected")).toBe("true");
    expect(combo(w).attributes("aria-activedescendant")).toBe(
      w.findAll("[role=option]")[0]!.attributes("id"),
    );
    await press(w, "ArrowUp"); // wraps to the last
    expect(w.findAll("[role=option]")[1]!.attributes("aria-selected")).toBe("true");
    await press(w, "ArrowDown"); // and round again
    expect(w.findAll("[role=option]")[0]!.attributes("aria-selected")).toBe("true");
    expect((await press(w, "Enter")).defaultPrevented).toBe(true);
    expect((combo(w).element as HTMLInputElement).value).toBe("Schusterjunge");
    expect(listbox(w).attributes("style")).toContain("display: none");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("Enter without an active suggestion is left to the form, other keys are ignored", async () => {
    const w = await openRelated();
    await typed(w, "Schuster");
    expect((await press(w, "Enter")).defaultPrevented).toBe(false);
    expect((await press(w, "a")).defaultPrevented).toBe(false);
    expect((await press(w, "ArrowDown", { isComposing: true })).defaultPrevented).toBe(false);
  });

  it("Esc closes an open list without leaving the form, a second Esc is not swallowed", async () => {
    const w = await openRelated();
    await typed(w, "Schuster");
    const first = await press(w, "Escape");
    expect(first.defaultPrevented).toBe(false);
    expect(listbox(w).attributes("style")).toContain("display: none");
    expect(w.find("form").exists()).toBe(true);
    const bubbled = vi.fn();
    document.addEventListener("keydown", bubbled);
    await press(w, "Escape");
    document.removeEventListener("keydown", bubbled);
    expect(bubbled).toHaveBeenCalled();
  });

  it("ignores the arrows without suggestions and closes the list on blur", async () => {
    const w = await openRelated();
    expect((await press(w, "ArrowDown")).defaultPrevented).toBe(false);
    await typed(w, "Schuster");
    await combo(w).trigger("blur");
    expect(combo(w).attributes("aria-expanded")).toBe("false");
  });

  it("keeps only the answer of the latest query when an earlier one arrives late", async () => {
    let late!: (v: { label: string; meaning: string; slug: string }[]) => void;
    vi.mocked(suggestWords).mockImplementationOnce(
      () => new Promise((resolve) => (late = resolve)),
    );
    const w = await openRelated();
    await combo(w).setValue("Sch"); // pending
    await typed(w, "Schuster"); // answered by the default mock
    late([{ label: "Veraltet", meaning: "alt", slug: "veraltet" }]);
    await flushPromises();
    expect(w.text()).not.toContain("Veraltet");
    expect(w.findAll("[role=option]")).toHaveLength(2);
  });

  it("offers nothing for a short term and nothing when the index fails", async () => {
    const w = await openRelated();
    await typed(w, "S");
    expect(w.findAll("[role=option]")).toHaveLength(0);
    vi.mocked(suggestWords).mockRejectedValueOnce(new Error("no index"));
    await typed(w, "Semmel");
    expect(w.findAll("[role=option]")).toHaveLength(0);
    expect(combo(w).attributes("aria-expanded")).toBe("false");
  });

  it("a refused empty click marks the combo, and typing clears the mark", async () => {
    const w = await openRelated();
    await submit(w).trigger("click");
    expect(combo(w).attributes("aria-invalid")).toBe("true");
    expect(combo(w).attributes("aria-describedby")).toContain("error");
    await typed(w, "Semmel");
    expect(combo(w).attributes("aria-invalid")).toBeUndefined();
  });

  it("a too long text is refused with the length message, not the missing one", async () => {
    const w = make("example");
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("x".repeat(201));
    await submit(w).trigger("click");
    expect(w.text()).toContain("Ditt is zu lang.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("a 400 about the related word or the report kind marks the matching control", async () => {
    fetchMock.mockResolvedValue({
      json: async () => ({ field: "relatedText", message: "Dit Wort jibt et nich." }),
      ok: false,
      status: 400,
    });
    const w = await openRelated();
    await typed(w, "Semmel");
    await submit(w).trigger("click");
    await flushPromises();
    expect(combo(w).attributes("aria-invalid")).toBe("true");
    expect(w.text()).toContain("Dit Wort jibt et nich.");
    fetchMock.mockResolvedValue({
      json: async () => ({ field: "kind", message: "Art kenn ick nich." }),
      ok: false,
      status: 400,
    });
    const e = make("error");
    await open("error");
    await byLabel(e, "Wat stimmt nich, und wat wär richtig?").setValue("Stimmt nich.");
    await submit(e).trigger("click");
    await flushPromises();
    expect(e.text()).toContain("Art kenn ick nich.");
  });

  it("Abbrechen of the report form hands the focus to the first visible report trigger", async () => {
    const hidden = document.createElement("button");
    hidden.setAttribute("data-report", "");
    hidden.checkVisibility = () => false;
    const visible = document.createElement("button");
    visible.setAttribute("data-report", "");
    visible.checkVisibility = () => true;
    document.body.append(hidden, visible);
    const w = make("error");
    await open("error");
    await w
      .findAll("button")
      .find((b) => b.text() === "Abbrechen")!
      .trigger("click");
    await flushPromises();
    expect(document.activeElement).toBe(visible);
    hidden.remove();
    visible.remove();
  });
});

describe("ContributeForm sources (fact only)", () => {
  const addSource = async (w: VueWrapper) => {
    await w
      .findAll("button")
      .find((b) => ["Quelle hinzufügen", "Noch eene Quelle"].includes(b.text()))!
      .trigger("click");
  };

  it("offers the sources field for a fact, not for an example", async () => {
    const fact = make("fact");
    await open("fact");
    expect(fact.find(".c-sources-field").exists()).toBe(true);
    const example = make("example");
    await open("example");
    expect(example.find(".c-sources-field").exists()).toBe(false);
  });

  it("sends no `sources` key when no row was added", async () => {
    const w = make("fact");
    await open("fact");
    await byLabel(w, "Dein Text").setValue("Kommt aus dem Lateinischen.");
    await submit(w).trigger("click");
    await flushPromises();
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).not.toHaveProperty("sources");
  });

  it("sends the filled rows as `sources`, trimmed, and ignores a blank row", async () => {
    const w = make("fact");
    await open("fact");
    await byLabel(w, "Dein Text").setValue("Kommt aus dem Lateinischen.");
    await addSource(w);
    await byLabel(w, "Quelle 1: Text").setValue(" Wahrig ");
    await byLabel(w, "Quelle 1: Link").setValue("https://example.test/e");
    await addSource(w);
    await submit(w).trigger("click");
    await flushPromises();
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).sources).toEqual([
      { text: "Wahrig", url: "https://example.test/e" },
    ]);
  });

  it("refuses a link that is not http(s) before sending, with the message on the field", async () => {
    const w = make("fact");
    await open("fact");
    await byLabel(w, "Dein Text").setValue("Text");
    await addSource(w);
    await byLabel(w, "Quelle 1: Link").setValue("javascript:alert(1)");
    await submit(w).trigger("click");
    await flushPromises();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(w.find(".c-sources-field [role=alert]").text()).toContain("http");
  });

  it("limits the rows to three and removes a row without moving its neighbour's text", async () => {
    const w = make("fact");
    await open("fact");
    for (let i = 0; i < 3; i++) await addSource(w);
    expect(
      w.findAll("button").some((b) => ["Quelle hinzufügen", "Noch eene Quelle"].includes(b.text())),
    ).toBe(false);
    await byLabel(w, "Quelle 1: Text").setValue("eins");
    await byLabel(w, "Quelle 2: Text").setValue("zwei");
    await w
      .findAll("button")
      .find((b) => b.text() === "Quelle 1 entfernen")!
      .trigger("click");
    expect((byLabel(w, "Quelle 1: Text").element as HTMLInputElement).value).toBe("zwei");
  });

  it("shows the server's refusal of the sources under the field and focuses it", async () => {
    fetchMock.mockResolvedValue({
      json: async () => ({ field: "sources", message: "Quelle: Text oder Link angeben." }),
      ok: false,
      status: 400,
    });
    const w = make("fact");
    await open("fact");
    await byLabel(w, "Dein Text").setValue("Text");
    await addSource(w);
    await byLabel(w, "Quelle 1: Text").setValue("Wahrig");
    await submit(w).trigger("click");
    await flushPromises();
    expect(w.find(".c-sources-field [role=alert]").text()).toBe("Quelle: Text oder Link angeben.");
    expect(document.activeElement).toBe(byLabel(w, "Quelle 1: Text").element);
    // Editing the sources clears the refusal.
    await byLabel(w, "Quelle 1: Text").setValue("Duden");
    expect(w.find(".c-sources-field [role=alert]").exists()).toBe(false);
  });
});

describe("ContributeForm tracking", () => {
  const fill = async (w: VueWrapper) => {
    await open("example");
    await byLabel(w, "Satz uff Berlinerisch").setValue("Zwee Schrippen, bitte.");
    await submit(w).trigger("click");
    await flushPromises();
  };

  it("tracks a sent contribution with its type", async () => {
    await fill(make("example"));
    expect(trackEvent).toHaveBeenCalledWith("Word", "Contribute sent", "example");
    expect(trackEvent).not.toHaveBeenCalledWith("Word", "Story sent", expect.anything());
  });

  it("tracks a sent story with its own action for the Matomo goal", async () => {
    const w = make("story");
    await open("story");
    await byLabel(w, "Deine Jeschichte").setValue("Eene Jeschichte");
    await submit(w).trigger("click");
    await flushPromises();
    expect(trackEvent).toHaveBeenCalledWith("Word", "Contribute sent", "story");
    expect(trackEvent).toHaveBeenCalledWith("Word", "Story sent", "");
  });

  it("tracks nothing as sent when the server refuses", async () => {
    fetchMock.mockResolvedValue({ json: async () => ({}), ok: false, status: 502 });
    await fill(make("example"));
    expect(trackEvent).not.toHaveBeenCalledWith("Word", "Contribute sent", expect.anything());
  });

  it("tracks nothing as sent when the request throws", async () => {
    fetchMock.mockRejectedValue(new TypeError("offline"));
    await fill(make("example"));
    expect(trackEvent).not.toHaveBeenCalledWith("Word", "Contribute sent", expect.anything());
  });

  it("tracks Abbrechen with the type", async () => {
    const w = make("example");
    await open("example");
    await w
      .findAll("button")
      .find((b) => b.text() === "Abbrechen")!
      .trigger("click");
    expect(trackEvent).toHaveBeenCalledWith("Word", "Contribute cancelled", "example");
  });
});
