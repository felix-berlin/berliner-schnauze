import type { VorschlagProfile } from "@lib/vorschlag/form.ts";

import { useSearchHistory } from "@composables/useSearchHistory.ts";
import { QUEUED_EVENT } from "@lib/vorschlag/offline.ts";
import {
  indexedDbStore,
  QUEUE_EMPTY_KEY,
  type QueueItem,
  refillQueue,
  takeQueue,
} from "@lib/vorschlag/queue.ts";
import { forgetProfile, loadProfile, saveProfile } from "@lib/vorschlag/storage.ts";
import { useStore } from "@nanostores/vue";
import { $bonStats, BON_STATS_START, rereadBonStats } from "@stores/bonStats.ts";
import { createToastNotify, dismissToast, type ToastOptions } from "@stores/toastNotify.ts";
import { $profile, $remember, rereadRemembered, setRemember } from "@stores/wordFeedback.ts";
import { safeGet, safeSet } from "@utils/safeStorage.ts";
import { useEventListener } from "@vueuse/core";
import { computed, ref, shallowRef } from "vue";

/** What this browser remembers (SPEC D4). */
export const AREA_TITLES = {
  feedback: "Angaben zu Wörtern",
  game: "Spielstand",
  history: "Suchverlauf",
  profile: "Name und E-Mail",
  queue: "Wartende Vorschläge",
} as const;
export type AreaKey = keyof typeof AREA_TITLES;
/** In the order of the page. */
export const AREA_KEYS: readonly AreaKey[] = ["history", "game", "profile", "queue", "feedback"];

const TOAST_ID = "settings-remembered";
const PROBE_KEY = "settings:probe";
const SHOWN_TERMS = 3;

// The probe writes, so it runs once per visit: on every `storage` event two open tabs would wake each other forever.
const canStoreLocally = (): boolean => {
  try {
    localStorage.setItem(PROBE_KEY, "1");
    localStorage.removeItem(PROBE_KEY);
    return true;
  } catch (err) {
    // Full, not blocked: what is there can still be shown and deleted.
    return (
      err instanceof DOMException && err.name === "QuotaExceededError" && localStorage.length > 0
    );
  }
};

const readQueue = async (): Promise<QueueItem[]> =>
  safeGet(QUEUE_EMPTY_KEY) === "1" ? [] : indexedDbStore.all().catch(() => []);

/** „jieper, molle, kieken und 5 weitere“ */
export const termsLabel = (terms: readonly string[]): string => {
  const rest = terms.length - SHOWN_TERMS;
  return terms.slice(0, SHOWN_TERMS).join(", ") + (rest > 0 ? ` und ${rest} weitere` : "");
};

export const queueLabel = (items: readonly QueueItem[]): string => {
  const personal = items.some(({ payload }) => payload.userName || payload.userMail);
  const lead = items.length === 1 ? "1 Vorschlag wartet" : `${items.length} Vorschläge warten`;
  return `${lead} auf Verbindung${personal ? ", mit Name und E-Mail" : ""}.`;
};

const notifyFailed = (actions?: ToastOptions["actions"]): void => {
  dismissToast(TOAST_ID);
  createToastNotify({
    actions,
    id: TOAST_ID,
    status: "error",
    text: "Versuch es noch einmal.",
    title: "Hat nich jeklappt",
  });
};

/** `onRestored` runs after „Rückgängig“ with the first area that came back. */
export function useRememberedData(onRestored: (key: AreaKey) => void) {
  const history = useSearchHistory();
  const stats = useStore($bonStats);
  const remember = useStore($remember);
  const profile = ref<VorschlagProfile | null>(loadProfile());
  const queue = shallowRef<QueueItem[]>([]);
  const canStore = canStoreLocally();

  const present = computed<Record<AreaKey, boolean>>(() => ({
    feedback: remember.value,
    game: Boolean(
      stats.value.totalGamesPlayed > 0 || stats.value.highScore > 0 || stats.value.playerName,
    ),
    history: history.all.value.length > 0,
    profile: profile.value !== null,
    queue: queue.value.length > 0,
  }));

  async function refresh(): Promise<void> {
    useSearchHistory(); // reads the shared list again
    rereadBonStats();
    rereadRemembered();
    profile.value = loadProfile();
    queue.value = await readQueue();
  }

  /** Clears one area and returns what puts it back. The old value lives in memory only. */
  const clearArea: Record<AreaKey, () => Promise<() => Promise<void>>> = {
    feedback: async () => {
      const old = $profile.get();
      setRemember(false);
      $profile.set({});
      return async () => {
        $profile.set(old);
        setRemember(true);
      };
    },
    game: async () => {
      const old = { ...$bonStats.get() };
      $bonStats.set({ ...BON_STATS_START });
      return async () => $bonStats.set(old);
    },
    history: async () => {
      const old = [...history.all.value];
      history.clear();
      return async () => history.restore(old);
    },
    profile: async () => {
      const old = loadProfile();
      forgetProfile();
      return async () => {
        if (old) saveProfile(old);
      };
    },
    queue: async () => {
      const old = await takeQueue();
      window.dispatchEvent(new CustomEvent(QUEUED_EVENT)); // the sender counts again
      return async () => {
        await refillQueue(old);
        safeSet(QUEUE_EMPTY_KEY, null);
        window.dispatchEvent(new CustomEvent(QUEUED_EVENT));
      };
    },
  };

  let isForgetting = false;

  /** Deletes the given areas that hold something, with „Rückgängig“. False when the browser did not let go. */
  async function forget(keys: readonly AreaKey[], title: string): Promise<boolean> {
    if (isForgetting) return false; // a second click would replace the undo with an empty one
    isForgetting = true;
    const undo: (() => Promise<void>)[] = [];
    let filled: AreaKey[] = [];
    const restore = async () => {
      const steps = await Promise.allSettled(undo.map((step) => step()));
      await refresh();
      if (steps.some((s) => s.status === "rejected") || filled.some((key) => !present.value[key]))
        throw new Error("not restored");
    };
    const undoAction = {
      label: "Rückgängig",
      onClick: () =>
        void restore().then(
          () => onRestored(filled[0]!),
          () => notifyFailed([undoAction]), // the old values are still here: try again
        ),
    };
    try {
      await refresh(); // the queue may have been sent meanwhile
      filled = keys.filter((key) => present.value[key]);
      if (!filled.length) return true;
      for (const key of filled) {
        // oxlint-disable-next-line no-await-in-loop -- a failure stops here and puts the rest back
        undo.push(await clearArea[key]());
      }
      await refresh();
      if (filled.some((key) => present.value[key])) throw new Error("still stored");
    } catch {
      await restore().then(
        () => notifyFailed(),
        () => notifyFailed([undoAction]),
      );
      return false;
    } finally {
      isForgetting = false;
    }
    // Dismissed, not replaced: the store keeps an equal toast, and with it the older „Rückgängig“.
    dismissToast(TOAST_ID);
    createToastNotify({
      actions: [undoAction],
      id: TOAST_ID,
      status: "success",
      title: `${title} jelöscht`,
    });
    return true;
  }

  /** Stores name and e-mail, then reads them back: a blocked storage fails silently. */
  function saveDetails(next: VorschlagProfile): boolean {
    saveProfile(next);
    profile.value = loadProfile();
    if (profile.value?.name !== next.name || profile.value.email !== next.email) {
      notifyFailed();
      return false;
    }
    dismissToast(TOAST_ID);
    createToastNotify({
      id: TOAST_ID,
      status: "success",
      title: `${AREA_TITLES.profile} jespeichert`,
    });
    return true;
  }

  void refresh();
  useEventListener(window, "storage", () => void refresh());
  useEventListener(window, QUEUED_EVENT, () => void refresh());
  useEventListener(window, "pageshow", (event: PageTransitionEvent) => {
    if (event.persisted) void refresh();
  });

  return {
    canStore,
    forget,
    present,
    profile,
    queue,
    saveDetails,
    terms: history.all,
  };
}
