import type { SearchState } from "@lib/search/state";
import type { SearchEntry } from "@lib/search/types";

import {
  type Availability,
  cacheKey,
  createBase,
  isDescription,
  type LanguageModelSession,
  rankCandidates,
} from "@lib/search/semantic";
import { trackEvent } from "@utils/analytics";
import { reportError } from "@utils/reportError.ts";
import { useEventListener } from "@vueuse/core";
import { computed, onUnmounted, ref, shallowRef, watch } from "vue";

const DISMISSED = "search-ai-dismissed";
const CACHE = "search-ai:";

const storage = {
  get: (key: string) => {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null; // blocked storage: no offer memory, no cache
    }
  },
  set: (key: string, value: string) => {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      // full or blocked: the next visit computes again
    }
  },
};

export type SemanticMode = "aus" | "angebot" | "laden" | "laeuft" | "fertig" | "fehler" | "leer";

/**
 * The meaning search state machine (SPEC §8.3) shared by the search page block (SemanticSearch.vue) and the
 * quick search dialog rows (QuickSearchKi.vue). `props` is a reactive object: a new query or filter drops the
 * result and the running request.
 */
export function useSemanticSearch(props: {
  availability: Exclude<Availability, "unavailable">;
  state: SearchState;
  /** The 40 filtered candidates for a state (`semanticCandidates`). */
  find: (s: SearchState) => Promise<SearchEntry[]>;
}) {
  const mode = ref<SemanticMode>("aus");
  const hits = shallowRef<SearchEntry[]>([]);
  const progress = ref<number | null>(null);
  const ranking = ref(false);
  const fb = ref<"ja" | "nee">();
  let dismissed = storage.get(DISMISSED) === "1";

  const step = computed(() =>
    progress.value !== null
      ? `Modell wird jeladen … ${Math.round(progress.value * 100)} %`
      : ranking.value
        ? "KI sortiert die besten 40 Kandidaten …"
        : "Wörterbuch wird vorbereitet …",
  );

  /* One base session per page visit, cloned per request (guide `language-model`). */
  let basePromise: Promise<LanguageModelSession> | undefined;
  const base = () =>
    (basePromise ??= createBase((p) => (progress.value = p < 1 ? p : null)).catch((error) => {
      basePromise = undefined; // the next click tries again
      throw error;
    }));
  /** Pre-warm only without a download: a download needs the user's click. */
  const warm = () => props.availability === "available" && void base().catch(() => {});

  let runId = 0;
  let runKey: string | undefined;
  let controller: AbortController | undefined;
  const stop = () => {
    runId++;
    controller?.abort();
    runKey = undefined;
  };
  const idle = (): SemanticMode => (isDescription(props.state.q) && !dismissed ? "angebot" : "aus");

  async function run() {
    const s = props.state;
    const id = ++runId;
    controller?.abort();
    const ctl = (controller = new AbortController());
    const key = (runKey = cacheKey(s));
    hits.value = [];
    fb.value = undefined;
    progress.value = null;
    ranking.value = false;
    mode.value = "laeuft";
    const cached = storage.get(CACHE + key);
    try {
      // base() runs inside the click: create() may start the model download.
      const [session, candidates] = await Promise.all([cached ? undefined : base(), props.find(s)]);
      if (id !== runId) return;
      let slugs: string[] = cached ? (JSON.parse(cached) as string[]) : [];
      if (!cached && candidates.length) {
        ranking.value = true;
        slugs = await rankCandidates(session!, s.q, candidates, ctl.signal);
        if (id !== runId) return;
        if (slugs.length) storage.set(CACHE + key, JSON.stringify(slugs)); // an empty answer is not kept: the retry asks again
      }
      const bySlug = new Map(candidates.map((e) => [e.slug, e]));
      hits.value = slugs.flatMap((slug) => bySlug.get(slug) ?? []);
      mode.value = hits.value.length ? "fertig" : "leer";
    } catch (error) {
      if (id !== runId) return; // own abort: a newer run or a query change took over
      // An AbortError here came from Chrome (session torn down): no answer, but not a bug to report.
      if ((error as Error | undefined)?.name !== "AbortError") reportError(error);
      mode.value = "fehler";
    }
  }

  /** KI button, Shift+Enter, the offer and the empty state. Searches only after this click. */
  function start() {
    if (!props.state.q.trim()) return;
    trackEvent("Search", "AI search started", "");
    if (props.availability !== "available" && !basePromise) mode.value = "laden";
    else void run();
  }

  function cancel() {
    stop();
    mode.value = "aus";
  }

  function dismiss() {
    trackEvent("Search", "AI search dismissed", "");
    dismissed = true;
    storage.set(DISMISSED, "1");
    mode.value = "aus";
  }

  function feedback(v: "ja" | "nee") {
    if (fb.value === v) return;
    fb.value = v;
    trackEvent("Search", "AI feedback", v);
  }

  // A new query or filter drops the result and the running request (SPEC §8.3).
  watch(
    () => cacheKey(props.state),
    (key) => {
      if (key === runKey) return;
      stop();
      hits.value = [];
      mode.value = idle();
    },
    { immediate: true },
  );
  watch(mode, (m) => m === "angebot" && warm(), { immediate: true });

  function destroy() {
    stop();
    if (mode.value === "laeuft") mode.value = "aus";
    const p = basePromise;
    basePromise = undefined;
    void p?.then(
      (s) => s.destroy(),
      () => {},
    );
  }
  useEventListener("pagehide", destroy);
  useEventListener(document, "astro:before-swap", destroy);
  onUnmounted(destroy);

  return { cancel, dismiss, fb, feedback, hits, mode, progress, run, start, step, warm };
}
