import StoryForm from "@components/word/StoryForm.vue";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent } from "vue";
const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@utils/analytics", () => ({ trackEvent }));

const TurnStile = defineComponent({
  emits: ["token", "error"],
  methods: { reset() {} },
  mounted() {
    this.$emit("token", "test-token");
  },
  template: "<div />",
});

const fetchMock = vi.fn();
const mountForm = (mode: "reply" | "report" = "report") =>
  mount(StoryForm, {
    attachTo: document.body,
    global: { stubs: { TurnStile } },
    props: { mode, storyId: "7" },
  });
const respond = (ok: boolean, body: unknown = {}) =>
  fetchMock.mockResolvedValue({ json: async () => body, ok, status: ok ? 200 : 502 });

beforeEach(() => {
  trackEvent.mockClear();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("StoryForm report", () => {
  it("shows the title, the placeholder, the counter and focuses the field", async () => {
    const w = mountForm();
    await flushPromises();
    expect(w.text()).toContain("Jeschichte melden");
    const field = w.find("textarea");
    expect(field.attributes("maxlength")).toBe("300");
    expect(field.attributes("rows")).toBe("3");
    expect(field.attributes("placeholder")).toBe(
      "Wat stimmt nich? Zum Beispiel beleidigend, Werbung oder persönliche Daten.",
    );
    expect(w.text()).toContain("0 / 300");
    expect(document.activeElement).toBe(field.element);
  });

  it("posts the reason and shows the thanks status, then emits done", async () => {
    respond(true, { reported: true });
    const w = mountForm();
    await w.find("textarea").setValue("Werbung");
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/comment-reports",
      expect.objectContaining({
        body: JSON.stringify({ commentId: 7, reason: "Werbung", turnstileToken: "test-token" }),
      }),
    );
    expect(w.find("[role=status]").text()).toContain("Danke, is anjekommen. Ick kiek mir dit an.");
    expect(w.emitted("done")).toHaveLength(1);
  });

  it("keeps the text, shows the alert and offers a retry when sending fails", async () => {
    respond(false);
    const w = mountForm();
    await w.find("textarea").setValue("Werbung");
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(w.find("[role=alert]").text()).toContain(
      "Nich jesendet. Keene Verbindung. Dein Text bleibt stehen.",
    );
    expect((w.find("textarea").element as HTMLTextAreaElement).value).toBe("Werbung");
    expect(w.find("button[type=submit]").text()).toBe("Nochmal versuchen");
    expect(w.emitted("done")).toBeUndefined();
  });

  it("shows a refusal without a body as a refusal, not as a lost connection", async () => {
    fetchMock.mockResolvedValue({
      json: async () => Promise.reject(new Error("html")),
      ok: false,
      status: 429,
    });
    const w = mountForm();
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(w.find("[role=alert]").text()).toContain("Dit wurde abjelehnt.");
    expect(w.find("[role=alert]").text()).not.toContain("Keene Verbindung");
  });

  it("waits for the captcha token and sends the held submit as soon as it arrives", async () => {
    respond(true, {});
    const Late = defineComponent({
      emits: ["token", "error"],
      methods: { reset() {} },
      template: "<div />",
    });
    const w = mount(StoryForm, {
      attachTo: document.body,
      global: { stubs: { TurnStile: Late } },
      props: { mode: "report", storyId: "7" },
    });
    await w.find("textarea").setValue("Werbung");
    await w.find("form").trigger("submit");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(w.find("[role=status]").text()).not.toBe("");
    w.findComponent(Late).vm.$emit("token", "late-token");
    await flushPromises();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).turnstileToken).toBe("late-token");
  });

  it("treats a thrown fetch like a failed send", async () => {
    fetchMock.mockRejectedValue(new TypeError("offline"));
    const w = mountForm();
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(w.find("[role=alert]").exists()).toBe(true);
  });

  it("emits cancel", async () => {
    const w = mountForm();
    await w.find("button[data-action=cancel]").trigger("click");
    expect(w.emitted("cancel")).toHaveLength(1);
  });
});

describe("StoryForm reply", () => {
  it("says what the server would refuse and sends nothing", async () => {
    const w = mountForm("reply");
    await w.find("textarea").setValue("kurz");
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(w.find("[role=alert]").text()).toContain("Bisken mehr musste schon schreiben.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts parent, text and the optional name to /api/comments", async () => {
    respond(true, { editKey: "k".repeat(43), id: 31, ok: true });
    const w = mountForm("reply");
    expect(w.text()).toContain("Antwort auf diese Jeschichte");
    expect(w.text()).toContain("0 / 500");
    await w.find("textarea").setValue("Ditt kenn ick ooch");
    await w.find("input[type=text]").setValue("Icke");
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/comments",
      expect.objectContaining({
        body: JSON.stringify({
          name: "Icke",
          parentId: 7,
          text: "Ditt kenn ick ooch",
          turnstileToken: "test-token",
        }),
      }),
    );
    expect(w.find("[role=status]").text()).toContain("Wird vor der Veröffentlichung jeprüft");
    expect(w.emitted("done")![0]).toEqual([
      { editKey: "k".repeat(43), id: 31, text: "Ditt kenn ick ooch" },
    ]);
  });
});

describe("StoryForm tracking", () => {
  const send = async (mode: "reply" | "report") => {
    const w = mountForm(mode);
    await w.find("textarea").setValue("Ditt kenn ick ooch");
    await w.find("form").trigger("submit");
    await flushPromises();
  };

  it("tracks a sent reply", async () => {
    respond(true, { editKey: "k".repeat(43), id: 31, ok: true });
    await send("reply");
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Word", "Story reply sent", "");
  });

  it("tracks a sent report", async () => {
    respond(true, { reported: true });
    await send("report");
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Word", "Story reported", "");
  });

  it("tracks nothing when the server refuses", async () => {
    respond(false);
    await send("reply");
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it("tracks nothing when the request throws", async () => {
    fetchMock.mockRejectedValue(new TypeError("offline"));
    await send("report");
    expect(trackEvent).not.toHaveBeenCalled();
  });
});
