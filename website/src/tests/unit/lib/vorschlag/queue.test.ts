import { emptyForm, toPayload } from "@lib/vorschlag/form.ts";
import { flushQueue, type QueueItem, type QueueStore } from "@lib/vorschlag/queue.ts";
import { describe, expect, it, vi } from "vitest";

const memoryStore = (): QueueStore & { size: () => number } => {
  const items: (QueueItem & { id: number })[] = [];
  let next = 1;
  return {
    add: async (item) => void items.push({ ...item, id: next++ }),
    all: async () => [...items],
    remove: async (id) =>
      void items.splice(
        items.findIndex((i) => i.id === id),
        1,
      ),
    size: () => items.length,
  };
};
const item = (word: string): QueueItem => ({
  payload: toPayload({ ...emptyForm(), meaning: "Bedeutung", word }, { email: "", name: "" }),
});

describe("flushQueue", () => {
  it("skips an item that was deleted during the run", async () => {
    const store = memoryStore();
    await store.add(item("a"));
    await store.add(item("b"));
    const result = await flushQueue(store, async (i) => (i.id === 1 ? "gone" : "sent"));
    expect(result).toMatchObject({ failed: [], kept: [], sent: 1 });
  });

  it("sends in the order they were queued", async () => {
    const store = memoryStore();
    await store.add(item("eins"));
    await store.add(item("zwei"));
    const order: string[] = [];
    const result = await flushQueue(store, async (i) => {
      order.push(i.payload.berlinerWord);
      return "sent";
    });
    expect(order).toEqual(["eins", "zwei"]);
    expect(result.sent).toBe(2);
    expect(store.size()).toBe(0);
  });

  it("stops at a missing connection and keeps the rest queued", async () => {
    const store = memoryStore();
    await store.add(item("eins"));
    await store.add(item("zwei"));
    const send = vi.fn().mockResolvedValueOnce("sent").mockResolvedValueOnce("retry");
    const result = await flushQueue(store, send);
    expect(result.sent).toBe(1);
    expect(store.size()).toBe(1);
  });

  it("drops a suggestion the server refused and reports it, the others go on", async () => {
    const store = memoryStore();
    await store.add(item("schlecht"));
    await store.add(item("gut"));
    const result = await flushQueue(store, async (i) =>
      i.payload.berlinerWord === "schlecht" ? "failed" : "sent",
    );
    expect(result.failed.map((f) => f.payload.berlinerWord)).toEqual(["schlecht"]);
    expect(result.sent).toBe(1);
    expect(store.size()).toBe(0);
  });

  it("keeps an item that asks to stay and goes on with the next one", async () => {
    const store = memoryStore();
    await store.add(item("eins"));
    await store.add(item("zwei"));
    const result = await flushQueue(store, async (i) =>
      i.payload.berlinerWord === "eins" ? "keep" : "sent",
    );
    expect(result.kept.map((i) => i.payload.berlinerWord)).toEqual(["eins"]);
    expect(result.sent).toBe(1);
    expect(store.size()).toBe(1);
  });

  it("stops when a sent item cannot be removed, so it is not sent twice", async () => {
    const store = memoryStore();
    await store.add(item("eins"));
    await store.add(item("zwei"));
    store.remove = async () => {
      throw new Error("blocked");
    };
    const send = vi.fn(async () => "sent" as const);
    const result = await flushQueue(store, send);
    expect(result.broken).toBe(true);
    expect(send).toHaveBeenCalledOnce();
  });
});
