import type { VorschlagPayload } from "./form.ts";

/** A suggestion that waits for the connection. Holds name and e-mail: IndexedDB is the one place besides localStorage. */
/** localStorage flag "the queue was empty when last looked at": a page load then skips opening IndexedDB. */
export const QUEUE_EMPTY_KEY = "vorschlag:queue-empty";

export type QueueItem = { id?: number; payload: VorschlagPayload };

/** The storage behind the queue (IndexedDB in the browser, a plain array in tests). `all` returns oldest first. */
export type QueueStore = {
  add: (item: QueueItem) => Promise<void>;
  all: () => Promise<(QueueItem & { id: number })[]>;
  remove: (id: number) => Promise<void>;
};

/**
 * "sent": the server took it; "retry": no connection (stay queued, the run stops); "failed": the server refused it for
 * good (leaves the queue); "keep": stays queued but the run goes on (e.g. refused, and its text has nowhere to go).
 * "gone": the visitor deleted it on /settings during the run.
 */
export type SendResult = "failed" | "gone" | "keep" | "retry" | "sent";

export type FlushResult = {
  /** The queue itself broke (a delete failed): the run stopped so nothing is sent twice. */
  broken: boolean;
  failed: (QueueItem & { id: number })[];
  kept: (QueueItem & { id: number })[];
  sent: number;
};

/**
 * Sends the waiting suggestions in the order they were queued. A `retry` stops the run (the next one would fail too
 * and must not overtake this one); a `failed` one leaves the queue and is reported, the rest go on.
 */
export const flushQueue = async (
  store: QueueStore,
  send: (item: QueueItem & { id: number }) => Promise<SendResult>,
): Promise<FlushResult> => {
  const result: FlushResult = { broken: false, failed: [], kept: [], sent: 0 };
  for (const item of await store.all()) {
    // The order is the point: one suggestion after the other.
    // oxlint-disable-next-line no-await-in-loop
    const outcome = await send(item);
    if (outcome === "retry") break;
    if (outcome === "gone") continue;
    if (outcome === "keep") {
      result.kept.push(item);
      continue;
    }
    try {
      // oxlint-disable-next-line no-await-in-loop
      await store.remove(item.id);
    } catch {
      // Sent but not removed: stop here, the next run would send it a second time.
      result.broken = true;
      break;
    }
    if (outcome === "sent") result.sent += 1;
    else result.failed.push(item);
  }
  return result;
};

const QUEUE_DB = "vorschlag-queue";
const QUEUE_STORE = "items";
export const SYNC_TAG = "vorschlag-queue";

const request = <T>(req: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

// One connection for the page: every operation used to open its own and none was closed.
let connection: Promise<IDBDatabase> | undefined;
const openDb = (): Promise<IDBDatabase> => {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(QUEUE_DB, 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore(QUEUE_STORE, { autoIncrement: true, keyPath: "id" });
    req.onsuccess = () => {
      // A newer version (another tab) must not wait for this connection.
      req.result.onversionchange = () => {
        req.result.close();
        connection = undefined;
      };
      resolve(req.result);
    };
    req.onerror = () => {
      connection = undefined;
      reject(req.error);
    };
  });
  return connection;
};

const objectStore = async (mode: IDBTransactionMode) =>
  (await openDb()).transaction(QUEUE_STORE, mode).objectStore(QUEUE_STORE);

export const indexedDbStore: QueueStore = {
  add: async (item) => {
    await request((await objectStore("readwrite")).add(item));
  },
  // Auto-increment keys ascend, so getAll() is already oldest first.
  all: async () => request((await objectStore("readonly")).getAll()),
  remove: async (id) => {
    await request((await objectStore("readwrite")).delete(id));
  },
};

const committed = (transaction: IDBTransaction): Promise<void> =>
  new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
  });

/** Empties the queue and returns what was in it. One transaction: either all of it goes or nothing. */
export const takeQueue = async (): Promise<Required<QueueItem>[]> => {
  const store = await objectStore("readwrite");
  const items: IDBRequest<Required<QueueItem>[]> = store.getAll();
  store.clear();
  await committed(store.transaction);
  return items.result;
};

/** Puts taken items back under their old ids, so the order stays and a running send knows them again. */
export const refillQueue = async (items: readonly Required<QueueItem>[]): Promise<void> => {
  const store = await objectStore("readwrite");
  for (const item of items) store.put(item);
  await committed(store.transaction);
};
