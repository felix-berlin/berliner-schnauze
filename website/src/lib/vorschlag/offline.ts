import { safeSet } from "@utils/safeStorage.ts";

import type { VorschlagPayload } from "./form.ts";

import { indexedDbStore, QUEUE_EMPTY_KEY, SYNC_TAG } from "./queue.ts";

export const QUEUED_EVENT = "vorschlag:queued";

/** Tells the sync (page and service worker) there is something to send. */
export const announceQueued = async (): Promise<void> => {
  safeSet(QUEUE_EMPTY_KEY, null);
  window.dispatchEvent(new CustomEvent(QUEUED_EVENT));
  try {
    const registration = await navigator.serviceWorker?.ready;
    // Background Sync exists in Chromium only; elsewhere the `online` event and the next page load do the sending.
    await (
      registration as
        | (ServiceWorkerRegistration & { sync?: { register: (t: string) => Promise<void> } })
        | undefined
    )?.sync?.register(SYNC_TAG);
  } catch {
    // no worker, no sync: the page sends on its own
  }
};

/** Puts a suggestion into the queue. */
export const enqueue = async (payload: VorschlagPayload): Promise<void> => {
  await indexedDbStore.add({ payload });
  await announceQueued();
};
