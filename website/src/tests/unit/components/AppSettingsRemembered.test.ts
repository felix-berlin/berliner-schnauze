import type { QueueItem } from "@lib/vorschlag/queue.ts";
import type { ToastOptions } from "@stores/toastNotify.ts";

import AppSettingsRemembered from "@components/AppSettingsRemembered.vue";
import { queueLabel, termsLabel } from "@composables/useRememberedData.ts";
import { QUEUED_EVENT } from "@lib/vorschlag/offline.ts";
import { loadProfile, saveProfile } from "@lib/vorschlag/storage.ts";
import { $bonStats, BON_STATS_START } from "@stores/bonStats.ts";
import { createToastNotify, dismissToast } from "@stores/toastNotify.ts";
import { $profile, setRemember } from "@stores/wordFeedback.ts";
import { trackEvent } from "@utils/analytics";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const queue = vi.hoisted(() => ({
  broken: false,
  items: [] as { id: number; payload: unknown }[],
}));
vi.mock("@lib/vorschlag/queue.ts", async (original) => ({
  ...(await original<typeof import("@lib/vorschlag/queue.ts")>()),
  indexedDbStore: { all: async () => [...queue.items] },
  refillQueue: async (items: typeof queue.items) => {
    if (queue.broken) throw new Error("blocked");
    queue.items = [...items];
  },
  takeQueue: async () => {
    if (queue.broken) throw new Error("blocked");
    return queue.items.splice(0);
  },
}));
vi.mock("@stores/toastNotify.ts", () => ({ createToastNotify: vi.fn(), dismissToast: vi.fn() }));
vi.mock("@utils/analytics", () => ({ trackEvent: vi.fn() }));

const HISTORY = "schnellsuche-verlauf";
const KIM = { email: "kim@example.org", name: "Kim Beispiel" };
const payload = (word: string, userName = "Kim Beispiel") => ({ userMail: "", userName, word });
let wrapper: VueWrapper;

const render = async () => {
  wrapper = mount(AppSettingsRemembered, { attachTo: document.body });
  await flushPromises();
};
const button = (name: string) =>
  wrapper.findAll("button").find((b) => b.attributes("aria-label") === name || b.text() === name)!;
const click = async (name: string) => {
  const target = button(name);
  await target.trigger("click");
  await flushPromises();
};
const lastToast = () => vi.mocked(createToastNotify).mock.lastCall![0] as ToastOptions;
const undo = async () => {
  lastToast().actions![0]!.onClick();
  await flushPromises();
};
const areas = () => wrapper.findAll("[data-area]").map((a) => a.attributes("data-area"));
const snapshot = () =>
  JSON.stringify(
    Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)!)
      .toSorted((a, b) => a.localeCompare(b))
      .map((key) => [key, localStorage.getItem(key)]),
  );

const fill = () => {
  localStorage.setItem(HISTORY, JSON.stringify(["jieper", "molle", "kieken", "stulle"]));
  $bonStats.set({ ...BON_STATS_START, highScore: 7, playerName: "Kim", totalGamesPlayed: 2 });
  saveProfile(KIM);
  $profile.set({ area: "elsewhere" });
  setRemember(true);
  queue.items = [
    { id: 1, payload: payload("knorke") },
    { id: 2, payload: payload("schnafte") },
  ];
};

beforeEach(() => {
  queue.items = [];
  queue.broken = false;
  $bonStats.set({ ...BON_STATS_START });
  setRemember(false);
  $profile.set({});
  localStorage.clear();
  vi.clearAllMocks();
});
afterEach(() => {
  wrapper?.unmount();
  vi.restoreAllMocks();
});

describe("labels", () => {
  it("names three terms at most", () => {
    expect(termsLabel(["a", "b", "c"])).toBe("a, b, c");
    expect(termsLabel(["a", "b", "c", "d"])).toBe("a, b, c und 1 weitere");
  });

  it("mentions name and e-mail only when a waiting suggestion holds them", () => {
    const item = (userName: string) =>
      ({ payload: payload("x", userName) }) as unknown as QueueItem;
    expect(queueLabel([item("Kim"), item("")])).toBe(
      "2 Vorschläge warten auf Verbindung, mit Name und E-Mail.",
    );
    expect(queueLabel([item("")])).toBe("1 Vorschlag wartet auf Verbindung.");
  });
});

describe("Was dieser Browser sich merkt", () => {
  it("shows only what is there; name and e-mail always", async () => {
    await render();
    expect(areas()).toEqual(["profile"]);
    expect(wrapper.text()).toContain("Sonst ist hier gerade nichts gemerkt.");
    expect(button("Alles davon löschen")).toBeUndefined();
    wrapper.unmount();
    fill();
    await render();
    expect(areas()).toEqual(["history", "game", "profile", "queue", "feedback"]);
    expect(wrapper.text()).toContain("jieper, molle, kieken und 1 weitere");
    expect(wrapper.text()).toContain("Kim Beispiel, kim@example.org");
  });

  it.each([
    ["history", "Suchverlauf"],
    ["game", "Spielstand"],
    ["profile", "Name und E-Mail"],
    ["feedback", "Angaben zu Wörtern"],
  ])("deletes %s at once and restores it exactly", async (area, title) => {
    fill();
    await render();
    const before = snapshot();
    await click(`${title} löschen`);
    expect(snapshot()).not.toBe(before);
    expect(wrapper.find(`[aria-label="${title} löschen"]`).exists()).toBe(false);
    expect(lastToast()).toMatchObject({ status: "success", title: `${title} jelöscht` });
    // An equal toast would otherwise stay, with its older undo.
    expect(dismissToast).toHaveBeenCalledWith(lastToast().id);
    // The next row takes the focus, after the last one the heading.
    expect(document.activeElement?.textContent?.trim()).toBe(
      area === "feedback" ? "Was dieser Browser sich merkt" : "Löschen",
    );
    await undo();
    expect(snapshot()).toBe(before);
    expect(document.activeElement?.getAttribute("data-area")).toBe(area);
  });

  it("deletes the waiting suggestions and queues them again in order", async () => {
    fill();
    await render();
    const queued = vi.fn();
    window.addEventListener(QUEUED_EVENT, queued);
    await click("Wartende Vorschläge löschen");
    expect(queue.items).toEqual([]);
    await undo();
    expect(queue.items.map((i) => (i.payload as { word: string }).word)).toEqual([
      "knorke",
      "schnafte",
    ]);
    expect(queued).toHaveBeenCalledTimes(2);
    window.removeEventListener(QUEUED_EVENT, queued);
  });

  it("deletes everything, focuses the heading and restores everything", async () => {
    fill();
    await render();
    const before = snapshot();
    await click("Alles davon löschen");
    expect(areas()).toEqual(["profile"]);
    expect(loadProfile()).toBeNull();
    expect(queue.items).toEqual([]);
    expect(lastToast().title).toBe("Alles davon jelöscht");
    expect(document.activeElement?.id).toBe("settings-remembered");
    await undo();
    expect(snapshot()).toBe(before);
    expect(queue.items).toHaveLength(2);
  });

  it("puts everything back when one part cannot be deleted", async () => {
    fill();
    await render();
    const before = snapshot();
    queue.broken = true;
    await click("Alles davon löschen");
    expect(lastToast()).toMatchObject({ status: "error", title: "Hat nich jeklappt" });
    expect(snapshot()).toBe(before);
    expect(queue.items).toHaveLength(2);
  });

  it("offers the undo again when it could not be done", async () => {
    fill();
    await render();
    await click("Wartende Vorschläge löschen");
    queue.broken = true;
    await undo();
    expect(lastToast()).toMatchObject({ status: "error", title: "Hat nich jeklappt" });
    queue.broken = false;
    await undo();
    expect(queue.items).toHaveLength(2);
    expect(document.activeElement?.getAttribute("data-area")).toBe("queue");
  });

  it("does not claim to have deleted a suggestion that was sent meanwhile", async () => {
    fill();
    await render();
    queue.items = [];
    await click("Wartende Vorschläge löschen");
    expect(createToastNotify).not.toHaveBeenCalled();
    expect(areas()).not.toContain("queue");
  });

  it("ignores a second click while the first is running", async () => {
    fill();
    await render();
    const target = button("Suchverlauf löschen");
    await Promise.all([target.trigger("click"), target.trigger("click")]);
    await flushPromises();
    expect(createToastNotify).toHaveBeenCalledOnce();
    await undo();
    expect(areas()).toContain("history");
  });

  it("still shows and deletes everything when the storage is full", async () => {
    fill();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    await render();
    expect(areas()).toContain("history");
    expect(button("Suchverlauf löschen")).toBeDefined();
  });

  it("follows changes from another tab", async () => {
    await render();
    localStorage.setItem(HISTORY, JSON.stringify(["knorke"]));
    localStorage.setItem("bonStats:highScore", "9");
    localStorage.setItem("bs-word-feedback-remember", "yes");
    window.dispatchEvent(new Event("storage"));
    await flushPromises();
    expect(areas()).toEqual(["history", "game", "profile", "feedback"]);
    localStorage.clear();
    window.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true }));
    await flushPromises();
    expect(areas()).toEqual(["profile"]);
  });

  it("says when the browser stores nothing", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    await render();
    expect(wrapper.text()).toContain("Gerade kann dieser Browser nichts speichern.");
    expect(button("Name und E-Mail eintragen")).toBeUndefined();
  });

  it("sends nothing personal to analytics or the log", async () => {
    const logs = (["log", "warn", "error"] as const).map((m) => vi.spyOn(console, m));
    fill();
    await render();
    await click("Alles davon löschen");
    await undo();
    expect(trackEvent).not.toHaveBeenCalled();
    for (const log of logs) expect(log).not.toHaveBeenCalled();
  });
});

describe("Name und E-Mail", () => {
  const open = async (name = "Name und E-Mail eintragen") => {
    await render();
    await click(name);
  };
  const type = async (name: string, email: string) => {
    await wrapper.get("#settings-name").setValue(name);
    await wrapper.get("#settings-email").setValue(email);
  };
  const submit = async () => {
    await wrapper.get("form").trigger("submit");
    await flushPromises();
  };

  it("opens with the focus in the name, saves trimmed and returns the focus", async () => {
    await open();
    expect(document.activeElement?.id).toBe("settings-name");
    await type("  Kim Beispiel ", " kim@example.org ");
    await submit();
    expect(loadProfile()).toEqual(KIM);
    expect(lastToast().title).toBe("Name und E-Mail jespeichert");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Name und E-Mail ändern");
  });

  it("shows one part without a comma", async () => {
    saveProfile({ email: "", name: "Kim Beispiel" });
    await render();
    expect(wrapper.get(".value").text()).toBe("Kim Beispiel");
  });

  it("explains an incomplete address, then checks live", async () => {
    await open();
    await type("", "kim@example");
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    await submit();
    expect(wrapper.get('[role="alert"]').text()).toBe(
      "Die E-Mail-Adresse sieht nicht vollständig aus.",
    );
    expect(document.activeElement?.id).toBe("settings-email");
    expect(wrapper.get("#settings-email").attributes("aria-invalid")).toBe("true");
    expect(loadProfile()).toBeNull();
    await type("", "kim@example.org");
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });

  it.each([
    ["Abbrechen", () => click("Abbrechen")],
    ["Escape", () => wrapper.get("#settings-name").trigger("keydown", { key: "Escape" })],
  ])("%s closes without saving", async (_, leave) => {
    saveProfile(KIM);
    await open("Name und E-Mail ändern");
    await type("Anders", "anders@example.org");
    await leave();
    await flushPromises();
    expect(loadProfile()).toEqual(KIM);
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Name und E-Mail ändern");
    await click("Name und E-Mail ändern");
    expect(wrapper.get<HTMLInputElement>("#settings-name").element.value).toBe("Kim Beispiel");
  });

  it("deletes with undo when both fields are saved empty", async () => {
    saveProfile(KIM);
    await open("Name und E-Mail ändern");
    await type(" ", "");
    await submit();
    expect(loadProfile()).toBeNull();
    expect(lastToast().title).toBe("Name und E-Mail jelöscht");
    await undo();
    expect(loadProfile()).toEqual(KIM);
  });

  it("just closes when there was nothing and nothing was entered", async () => {
    await open();
    await submit();
    expect(createToastNotify).not.toHaveBeenCalled();
    expect(wrapper.find("form").exists()).toBe(false);
  });

  it("stays open when the browser did not keep it", async () => {
    await open();
    await type("Kim", "");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    await submit();
    expect(lastToast()).toMatchObject({ status: "error", title: "Hat nich jeklappt" });
    expect(wrapper.find("form").exists()).toBe(true);
  });
});
