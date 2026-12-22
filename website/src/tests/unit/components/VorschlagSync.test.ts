import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent } from "vue";

const { createToastNotify, postSuggestion, store } = vi.hoisted(() => {
  const items: { id: number; payload: unknown }[] = [];
  return {
    createToastNotify: vi.fn(),
    postSuggestion: vi.fn(),
    store: {
      add: async (item: { payload: unknown }) => void items.push({ id: items.length + 1, ...item }),
      all: async () => [...items],
      items,
      remove: async (id: number) =>
        void items.splice(
          items.findIndex((i) => i.id === id),
          1,
        ),
    },
  };
});
vi.mock("@stores/toastNotify.ts", () => ({ createToastNotify, dismissToast: vi.fn() }));
vi.mock("@lib/vorschlag/send.ts", async () => ({
  ...(await vi.importActual<object>("@lib/vorschlag/send.ts")),
  postSuggestion,
}));
vi.mock("@lib/vorschlag/queue.ts", async () => ({
  ...(await vi.importActual<object>("@lib/vorschlag/queue.ts")),
  indexedDbStore: store,
}));
vi.mock("@lib/vorschlag/open.ts", () => ({ openVorschlag: vi.fn() }));

import TurnStile from "@components/TurnStile.vue";
import VorschlagSync from "@components/VorschlagSync.vue";
import { emptyForm, toPayload } from "@lib/vorschlag/form.ts";
import { QUEUED_EVENT } from "@lib/vorschlag/offline.ts";
import { openVorschlag } from "@lib/vorschlag/open.ts";
import { QUEUE_EMPTY_KEY, SYNC_TAG } from "@lib/vorschlag/queue.ts";
import { loadDraft, saveDraft } from "@lib/vorschlag/storage.ts";

// Like the real widget: a token when it mounts and a new one after every reset.
let issued = 0;
// Off: a reset gives no token until the test emits one from the widget.
let autoReset = true;
const TurnStileStub = defineComponent({
  emits: ["token", "error"],
  methods: {
    reset() {
      if (autoReset) this.$emit("token", `token-${++issued}`);
    },
  },
  mounted() {
    this.$emit("token", `token-${++issued}`);
  },
  template: "<div />",
});

const payload = (word: string) =>
  toPayload({ ...emptyForm(), meaning: "Beispielbedeutung", word }, { email: "", name: "" });
const wrappers: { unmount: () => void }[] = [];
const mountSync = () => {
  const w = mount(VorschlagSync, { global: { stubs: { TurnStile: TurnStileStub } } });
  wrappers.push(w);
  return w;
};
const settle = async () => {
  for (let i = 0; i < 6; i++) await flushPromises();
};

beforeEach(() => {
  store.items.length = 0;
  issued = 0;
  autoReset = true;
  sessionStorage.clear();
  localStorage.clear();
  createToastNotify.mockReset();
  postSuggestion.mockReset();
});
afterEach(() => {
  for (const w of wrappers.splice(0)) w.unmount();
  vi.useRealTimers();
});

describe("VorschlagSync", () => {
  it("renders no widget while nothing waits", async () => {
    const w = mountSync();
    await settle();
    expect(w.findComponent(TurnStile).exists()).toBe(false);
    expect(postSuggestion).not.toHaveBeenCalled();
  });

  it("opens the queue on a page load only when it was not known to be empty", async () => {
    const all = vi.spyOn(store, "all");
    mountSync();
    await settle();
    expect(all).toHaveBeenCalledTimes(2); // the read and the re-read after the flag
    expect(localStorage.getItem(QUEUE_EMPTY_KEY)).toBe("1");

    mountSync();
    await settle();
    expect(all).toHaveBeenCalledTimes(2); // the read and the re-read after the flag
    all.mockRestore();
  });

  it("sends a waiting suggestion with a token, empties the queue and says so", async () => {
    await store.add({ payload: payload("Beispielwort") });
    postSuggestion.mockResolvedValue({ kind: "sent" });
    mountSync();
    await settle();
    expect(postSuggestion).toHaveBeenCalledOnce();
    expect(postSuggestion.mock.calls[0]![1]).toBe("token-1");
    expect(store.items).toHaveLength(0);
    expect(createToastNotify).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Vorschlag is raus" }),
    );
  });

  it("does not send a suggestion that was deleted while it waited for a token", async () => {
    await store.add({ payload: payload("Erstes") });
    await store.add({ payload: payload("Zweites") });
    autoReset = false; // the second one has to wait
    postSuggestion.mockResolvedValue({ kind: "sent" });
    const w = mountSync();
    await settle();
    expect(postSuggestion).toHaveBeenCalledOnce();
    store.items.length = 0; // „Löschen“ on /settings
    w.findComponent(TurnStile).vm.$emit("token", "token-spaet");
    await settle();
    expect(postSuggestion).toHaveBeenCalledOnce();
    expect(createToastNotify).not.toHaveBeenCalledWith(
      expect.objectContaining({ title: "Nich jesendet" }),
    );
  });

  it("tells the page when the queue changed", async () => {
    const changed = vi.fn();
    window.addEventListener(QUEUED_EVENT, changed);
    await store.add({ payload: payload("Beispielwort") });
    postSuggestion.mockResolvedValue({ kind: "sent" });
    mountSync();
    await settle();
    expect(changed).toHaveBeenCalledOnce();
    window.removeEventListener(QUEUED_EVENT, changed);
  });

  it("puts a refused suggestion into the draft and offers to open it", async () => {
    await store.add({ payload: payload("Beispielwort") });
    postSuggestion.mockResolvedValue({ kind: "refused", message: "" });
    mountSync();
    await settle();
    expect(store.items).toHaveLength(0);
    expect(loadDraft()?.word).toBe("Beispielwort");
    const toast = createToastNotify.mock.calls.at(-1)![0];
    expect(toast.title).toBe("Nich jesendet");
    expect(toast.actions).toHaveLength(1);
  });

  it("keeps a refused suggestion queued when a draft is open, and does not send it again", async () => {
    saveDraft({ ...emptyForm(), word: "Tippe-ich-gerade" });
    await store.add({ payload: payload("Beispielwort") });
    postSuggestion.mockResolvedValue({ kind: "refused", message: "" });
    mountSync();
    await settle();
    expect(store.items).toHaveLength(1);
    expect(loadDraft()?.word).toBe("Tippe-ich-gerade");
    const toast = createToastNotify.mock.calls.at(-1)![0];
    expect(toast.actions).toEqual([]);
    expect(toast.text).not.toContain("noch da");

    window.dispatchEvent(new Event("online"));
    await settle();
    expect(postSuggestion).toHaveBeenCalledOnce();
  });

  it("waits after a failed send: a new token does not restart it, 'online' does", async () => {
    await store.add({ payload: payload("Beispielwort") });
    postSuggestion.mockResolvedValue({ kind: "error", message: "" });
    mountSync();
    await settle();
    expect(postSuggestion).toHaveBeenCalledOnce();
    expect(store.items).toHaveLength(1);

    window.dispatchEvent(new Event("online"));
    await settle();
    expect(postSuggestion).toHaveBeenCalledTimes(2);
  });

  it("does not send twice when 'online' fires during a run", async () => {
    await store.add({ payload: payload("Beispielwort") });
    let finish: (v: { kind: "sent" }) => void = () => undefined;
    postSuggestion.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    mountSync();
    await settle();
    window.dispatchEvent(new Event("online"));
    await settle();
    finish({ kind: "sent" });
    await settle();
    expect(postSuggestion).toHaveBeenCalledOnce();
  });

  it("waits for a fresh token between two suggestions", async () => {
    autoReset = false;
    await store.add({ payload: payload("Eins") });
    await store.add({ payload: payload("Zwei") });
    postSuggestion.mockResolvedValue({ kind: "sent" });
    const w = mountSync();
    await settle();
    expect(postSuggestion).toHaveBeenCalledOnce();
    w.findComponent(TurnStile).vm.$emit("token", "token-next");
    await settle();
    expect(postSuggestion).toHaveBeenCalledTimes(2);
    expect(postSuggestion.mock.calls[1]![1]).toBe("token-next");
    expect(store.items).toHaveLength(0);
  });

  it("keeps the suggestion queued when no fresh token comes within a minute", async () => {
    vi.useFakeTimers({ toFake: ["clearTimeout", "setTimeout"] });
    autoReset = false;
    await store.add({ payload: payload("Eins") });
    await store.add({ payload: payload("Zwei") });
    postSuggestion.mockResolvedValue({ kind: "sent" });
    mountSync();
    await settle();
    await vi.advanceTimersByTimeAsync(60_000);
    await settle();
    expect(postSuggestion).toHaveBeenCalledOnce();
    expect(store.items.map((i) => i.id)).toEqual([2]);
  });

  it("tells the visitor when the captcha widget fails", async () => {
    await store.add({ payload: payload("Beispielwort") });
    postSuggestion.mockResolvedValue({ kind: "error", message: "" });
    const w = mountSync();
    await settle();
    createToastNotify.mockClear();
    w.findComponent(TurnStile).vm.$emit("error");
    expect(createToastNotify).toHaveBeenCalledWith(
      expect.objectContaining({ id: "vorschlag-stuck" }),
    );
  });

  it("survives a store that breaks during a send", async () => {
    await store.add({ payload: payload("Beispielwort") });
    postSuggestion.mockRejectedValue(new Error("boom"));
    mountSync();
    await settle();
    expect(store.items).toHaveLength(1);
  });

  it("opens the saved draft from the failure toast", async () => {
    await store.add({ payload: payload("Beispielwort") });
    postSuggestion.mockResolvedValue({ kind: "refused", message: "" });
    mountSync();
    await settle();
    createToastNotify.mock.calls.at(-1)![0].actions[0].onClick();
    await settle();
    expect(openVorschlag).toHaveBeenCalledOnce();
  });

  it("asks for a new token on 'online' when the last one is spent, and warns after three failed rounds", async () => {
    autoReset = false;
    await store.add({ payload: payload("Beispielwort") });
    postSuggestion.mockResolvedValue({ kind: "error", message: "" });
    const w = mountSync();
    await settle();
    expect(postSuggestion).toHaveBeenCalledOnce();
    // Token spent, no new one yet: 'online' asks the widget for one (the stub gives none).
    window.dispatchEvent(new Event("online"));
    await settle();
    expect(postSuggestion).toHaveBeenCalledOnce();
    for (let i = 0; i < 2; i++) {
      w.findComponent(TurnStile).vm.$emit("token", `again-${i}`);
      window.dispatchEvent(new Event("online"));
      await settle();
    }
    expect(createToastNotify).toHaveBeenCalledWith(
      expect.objectContaining({ id: "vorschlag-stuck" }),
    );
  });

  it("sends when the service worker wakes the page for background sync", async () => {
    const worker = new EventTarget();
    Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: worker });
    await store.add({ payload: payload("Beispielwort") });
    postSuggestion.mockResolvedValue({ kind: "error", message: "" });
    mountSync();
    await settle();
    expect(postSuggestion).toHaveBeenCalledOnce();
    worker.dispatchEvent(new MessageEvent("message", { data: { tag: SYNC_TAG } }));
    await settle();
    expect(postSuggestion).toHaveBeenCalledTimes(2);
    Reflect.deleteProperty(navigator, "serviceWorker");
  });
});
