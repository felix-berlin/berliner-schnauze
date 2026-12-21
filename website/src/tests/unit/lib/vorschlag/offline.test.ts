// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { add } = vi.hoisted(() => ({ add: vi.fn() }));
vi.mock("@lib/vorschlag/queue.ts", () => ({
  QUEUE_EMPTY_KEY: "vorschlag:queue-empty",
  SYNC_TAG: "vorschlag-queue",
  indexedDbStore: { add },
}));

import { emptyForm, toPayload } from "@lib/vorschlag/form.ts";
import { enqueue, QUEUED_EVENT } from "@lib/vorschlag/offline.ts";

const payload = toPayload(
  { ...emptyForm(), meaning: "Beispielbedeutung", word: "Beispielwort" },
  { email: "", name: "" },
);

beforeEach(() => {
  add.mockReset().mockResolvedValue(undefined);
});
afterEach(() => Reflect.deleteProperty(navigator, "serviceWorker"));

describe("enqueue", () => {
  it("drops the 'queue is empty' flag so the next page load looks", async () => {
    localStorage.setItem("vorschlag:queue-empty", "1");
    await enqueue(payload);
    expect(localStorage.getItem("vorschlag:queue-empty")).toBeNull();
  });

  it("stores the suggestion and announces it", async () => {
    const heard = vi.fn();
    window.addEventListener(QUEUED_EVENT, heard, { once: true });
    await enqueue(payload);
    expect(add).toHaveBeenCalledWith({ payload });
    expect(heard).toHaveBeenCalledOnce();
  });

  it("works without a service worker", async () => {
    await expect(enqueue(payload)).resolves.toBeUndefined();
  });

  it("registers Background Sync where it exists", async () => {
    const register = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: { ready: Promise.resolve({ sync: { register } }) },
    });
    await enqueue(payload);
    expect(register).toHaveBeenCalledWith("vorschlag-queue");
  });

  it("rejects when the browser will not store it, so the form can say so", async () => {
    add.mockImplementation(async () => {
      throw new Error("blocked");
    });
    const outcome = await enqueue(payload).then(
      () => "stored",
      (error: Error) => error.message,
    );
    expect(outcome).toBe("blocked");
  });
});
