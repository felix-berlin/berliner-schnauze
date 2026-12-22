import type { SearchState } from "@lib/search/state";
import type { SearchEntry } from "@lib/search/types";
import type { WordDb } from "@services/wordSearchDb";

import { prepareRanking } from "@lib/search/rank";
import { semanticCandidates } from "@lib/search/run";
import { fetchSearchIndex } from "@services/searchIndex.ts";
import { getWordDb } from "@services/wordSearchDb";
import { reportError } from "@utils/reportError.ts";
import { useOnline } from "@vueuse/core";
import { computed, ref, shallowRef, watch } from "vue";

type SearchIndex = { db: WordDb; entries: SearchEntry[] };

/**
 * The word index for the search page and the header quick search (single-flight underneath).
 * `onReady` runs after every successful load; a failed load sets `loadError` and retries once back online.
 * `onEntries` runs earlier, once the words are there: lists without a query need no full-text index, which takes a
 * phone over a second more.
 */
export function useSearchIndex(onReady: () => void, onEntries?: () => void) {
  const entries = shallowRef<SearchEntry[]>();
  const index = shallowRef<SearchIndex>();
  const ready = computed(() => !!index.value);
  const loadError = ref(false);
  const online = useOnline();
  let loading: Promise<unknown> | undefined;

  async function fill() {
    const words = (await fetchSearchIndex()) as SearchEntry[];
    entries.value = words;
    onEntries?.();
    const { db } = await getWordDb();
    await prepareRanking(words);
    index.value = { db, entries: words };
  }

  async function load() {
    loadError.value = false;
    try {
      await (loading = fill());
      onReady();
    } catch (error) {
      if (navigator.onLine) reportError(error); // offline is expected, not a bug
      loadError.value = true;
    }
  }
  watch(online, (now) => now && loadError.value && void load());

  /** Waits for a load in flight; never rejects. */
  const settled = () => loading?.catch(() => {});

  /** Candidates for the meaning search; waits for the index while it loads. */
  async function findCandidates(s: SearchState) {
    if (!index.value) await settled();
    // An empty index is a cold one, not „no candidates“: the meaning search shows its error state (retryable).
    if (!index.value?.entries.length)
      throw new Error("search index unavailable for the meaning search");
    return semanticCandidates(index.value.db, index.value.entries, s);
  }

  return { entries, findCandidates, index, load, loadError, online, ready };
}
