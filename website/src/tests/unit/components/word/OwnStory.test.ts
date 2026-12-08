import OwnStory from "@components/word/OwnStory.vue";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const NOW = new Date("2026-01-01T12:00:00.000Z");
const KEY = "k".repeat(43);
const fetchMock = vi.fn();
const respond = (ok: boolean, body: unknown = {}) =>
  fetchMock.mockResolvedValue({ json: async () => body, ok, status: ok ? 200 : 502 });
const mountOwn = (props: Record<string, unknown> = {}) =>
  mount(OwnStory, {
    attachTo: document.body,
    props: { at: NOW.getTime() - 60_000, editKey: KEY, id: "7", text: "Ditt war so", ...props },
  });
const btn = (w: ReturnType<typeof mountOwn>, label: string) =>
  w.findAll("button").find((b) => b.text().includes(label))!;

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("OwnStory", () => {
  it("shows the header, the text and the remaining time as m:ss", () => {
    const w = mountOwn();
    expect(w.text()).toContain("Deine Jeschichte");
    expect(w.text()).toContain("wird jeprüft");
    expect(w.text()).toContain("nur für dich sichtbar");
    expect(w.text()).toContain("Ditt war so");
    expect(w.text()).toContain("Bearbeiten und Löschen noch 4:00 Min.");
    vi.advanceTimersByTime(1000);
    return w.vm.$nextTick().then(() => expect(w.text()).toContain("noch 3:59 Min."));
  });

  it("drops Bearbeiten and Löschen after the 5 minutes but keeps the header", async () => {
    const w = mountOwn({ at: NOW.getTime() - 4 * 60_000 - 59_000 });
    expect(w.text()).toContain("Bearbeiten");
    vi.advanceTimersByTime(2000);
    await w.vm.$nextTick();
    expect(w.text()).toContain("Deine Jeschichte");
    expect(w.text()).not.toContain("Bearbeiten");
    expect(w.text()).not.toContain("Löschen");
  });

  it("has no actions without an edit key", () => {
    const w = mountOwn({ at: undefined, editKey: undefined });
    expect(w.text()).toContain("Deine Jeschichte");
    expect(w.text()).not.toContain("Bearbeiten");
  });

  it("edits: PATCH with the key, shows the new text, emits updated", async () => {
    respond(true, { pending: true, text: "Ditt war janz anders" });
    const w = mountOwn();
    await btn(w, "Bearbeiten").trigger("click");
    const area = w.find("textarea");
    expect(w.text()).toContain("Jeschichte bearbeiten");
    await area.setValue("Ditt war janz anders");
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/comments/7",
      expect.objectContaining({
        body: JSON.stringify({ editKey: KEY, text: "Ditt war janz anders" }),
        method: "PATCH",
      }),
    );
    expect(w.find("textarea").exists()).toBe(false);
    expect(w.text()).toContain("Ditt war janz anders");
    expect(w.emitted("updated")![0]).toEqual(["Ditt war janz anders"]);
  });

  it("keeps the text and offers a retry when saving fails", async () => {
    respond(false);
    const w = mountOwn();
    await btn(w, "Bearbeiten").trigger("click");
    await w.find("textarea").setValue("neu jeschrieben");
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(w.find("[role=alert]").text()).toContain("Nich jesendet.");
    expect((w.find("textarea").element as HTMLTextAreaElement).value).toBe("neu jeschrieben");
    expect(btn(w, "Nochmal versuchen").exists()).toBe(true);
  });

  it("leaves the edit form on Abbrechen and keeps the old text", async () => {
    const w = mountOwn();
    await btn(w, "Bearbeiten").trigger("click");
    await w.find("textarea").setValue("halb jetippt");
    await btn(w, "Abbrechen").trigger("click");
    expect(w.find("textarea").exists()).toBe(false);
    expect(w.text()).toContain("Ditt war so");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the server's refusal and offers no retry when it says no", async () => {
    fetchMock.mockResolvedValue({
      json: async () => ({ error: "Dit jeht nich mehr." }),
      ok: false,
      status: 403,
    });
    const w = mountOwn();
    await btn(w, "Bearbeiten").trigger("click");
    await w.find("textarea").setValue("neu jeschrieben");
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(w.find("[role=alert]").text()).toContain("Dit jeht nich mehr.");
    expect(w.find("[role=alert]").text()).not.toContain("Keene Verbindung");
    expect(w.text()).not.toContain("Nochmal versuchen");
  });

  it("names a lost connection as such and offers a retry", async () => {
    fetchMock.mockRejectedValue(new TypeError("offline"));
    const w = mountOwn();
    await btn(w, "Bearbeiten").trigger("click");
    await w.find("textarea").setValue("neu jeschrieben");
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(w.find("[role=alert]").text()).toContain("Keene Verbindung");
    expect(btn(w, "Nochmal versuchen").exists()).toBe(true);
  });

  it("does not send a text that is too short", async () => {
    const w = mountOwn();
    await btn(w, "Bearbeiten").trigger("click");
    await w.find("textarea").setValue("ab");
    await w.find("form").trigger("submit");
    await flushPromises();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(w.find("[role=alert]").text()).toContain("Bisken mehr musste schon schreiben.");
  });

  it("keeps the text and disables Speichern when the time runs out while editing", async () => {
    const w = mountOwn({ at: NOW.getTime() - 4 * 60_000 - 58_000 });
    await btn(w, "Bearbeiten").trigger("click");
    await w.find("textarea").setValue("noch ma neu");
    vi.advanceTimersByTime(3000);
    await w.vm.$nextTick();
    expect(w.text()).toContain("Die 5 Minuten sind um. Speichern jeht nich mehr.");
    expect((w.find("textarea").element as HTMLTextAreaElement).value).toBe("noch ma neu");
    expect(btn(w, "Speichern").attributes("aria-disabled")).toBe("true");
    await w.find("form").trigger("submit");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("asks inline before deleting, then shows Jelöscht.", async () => {
    respond(true, { deleted: true });
    const w = mountOwn();
    await btn(w, "Löschen").trigger("click");
    const dialog = w.find("[role=alertdialog]");
    expect(dialog.text()).toContain("Jeschichte löschen?");
    expect(dialog.text()).toContain("Dit jeht nich rückgängig.");
    await btn(w, "Behalten").trigger("click");
    expect(w.find("[role=alertdialog]").exists()).toBe(false);
    await btn(w, "Löschen").trigger("click");
    await w
      .find("[role=alertdialog]")
      .findAll("button")
      .find((b) => b.text() === "Löschen")!
      .trigger("click");
    await flushPromises();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/comments/7",
      expect.objectContaining({ body: JSON.stringify({ editKey: KEY }), method: "DELETE" }),
    );
    expect(w.find("[role=status]").text()).toBe("Jelöscht.");
    expect(w.emitted("deleted")).toHaveLength(1);
  });

  it("keeps the story and shows the alert when deleting fails", async () => {
    respond(false);
    const w = mountOwn();
    await btn(w, "Löschen").trigger("click");
    await w
      .find("[role=alertdialog]")
      .findAll("button")
      .find((b) => b.text() === "Löschen")!
      .trigger("click");
    await flushPromises();
    expect(w.find("[role=alert]").text()).toContain("Nich jesendet.");
    expect(w.emitted("deleted")).toBeUndefined();
  });
});
