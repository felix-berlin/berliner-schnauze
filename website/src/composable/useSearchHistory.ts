import { safeGetJson, safeSet } from "@utils/safeStorage.ts";
import { computed, readonly, ref } from "vue";
// Named import: the linter takes `z.catch` for `Promise.catch`.
import { catch as fallback } from "zod/mini";
import * as z from "zod/mini";

const KEY = "schnellsuche-verlauf";
/** „Zuletzt jesucht“ shows this many (SPEC §21.1). */
export const HISTORY_SHOWN = 3;
export const HISTORY_MAX = 10;

const same = (a: string, b: string) => a.toLocaleLowerCase("de") === b.toLocaleLowerCase("de");

const storedList = fallback(z.array(z.unknown()), []);
const term = z.string();

// Blocked storage or junk: start empty, the history then lives in memory for this page only.
const read = () =>
  storedList.parse(safeGetJson(KEY)).filter((t): t is string => term.safeParse(t).success);

const write = (list: string[]) => safeSet(KEY, list.length ? JSON.stringify(list) : null);

// One list per page: the quick search in the persisted header must not write back what /settings just cleared.
const all = ref<string[]>([]);

/** Reads the stored list again. */
export const rereadSearchHistory = (): void => {
  all.value = read();
};
// Deleted on /settings in another tab: the next search here must not store the old list again.
if (typeof window !== "undefined") window.addEventListener("storage", rereadSearchHistory);

/**
 * Quick search history, local to the browser only (SPEC „Entscheidungen“ §26.1). Newest first, deduped case-insensitively.
 * `save` runs only when the caller decides (Task 17: on picking a hit).
 */
export function useSearchHistory() {
  rereadSearchHistory();
  const set = (list: string[]) => {
    all.value = list;
    write(list);
  };
  return {
    all: readonly(all),
    clear: () => set([]),
    recent: computed(() => all.value.slice(0, HISTORY_SHOWN)),
    remove: (term: string) => set(all.value.filter((t) => !same(t, term))),
    /** Puts a list back as it was („Rückgängig“ on /settings). */
    restore: (terms: readonly string[]) => set([...terms]),
    save(term: string) {
      const t = term.trim();
      if (t) set([t, ...all.value.filter((x) => !same(x, t))].slice(0, HISTORY_MAX));
    },
  };
}
