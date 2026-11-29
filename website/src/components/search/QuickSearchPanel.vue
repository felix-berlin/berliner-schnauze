<template>
  <div class="box" @keydown="onKeydown">
    <div class="top">
      <IconSearch class="lens" aria-hidden="true" />
      <input
        ref="field"
        v-model="input"
        type="search"
        role="combobox"
        aria-label="Wort oder Bedeutung suchen"
        aria-expanded="true"
        :aria-controls="listShown ? LIST_ID : undefined"
        aria-autocomplete="list"
        :aria-activedescendant="listShown ? activeId : undefined"
        :placeholder="wide ? 'Such ’n Wort oder wat et bedeutet' : 'Wort oder Bedeutung'"
        :maxlength="MAX_QUERY"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        enterkeyhint="go"
      />
      <button v-if="input" type="button" class="clear" aria-label="Suche leeren" @click="clear">
        <IconX aria-hidden="true" />
      </button>
      <!-- The name keeps the visible „esc“ (label-content-name-mismatch) and says what it does. -->
      <button v-if="wide" type="button" class="esc" @click="emit('close')">
        esc<span class="u-sr-only"> Schließen</span>
      </button>
      <button v-else type="button" class="cancel" @click="emit('close')">Abbrechen</button>
    </div>

    <div class="body">
      <SearchLoadState v-if="failed" :online="online" @retry="retry" />
      <div
        v-else-if="skeleton"
        class="skeleton"
        role="progressbar"
        aria-busy="true"
        aria-label="Treffer werden jeladen"
      >
        <div v-for="n in 4" :key="n" class="bone"><i /><i /></div>
      </div>
      <div v-if="!skeleton && !failed && view?.mode === 'none'" class="none">
        <BerlinerBaer mood="blank" :size="84" />
        <div>
          <template v-if="view.kiNone">
            <h2>Nüscht Passendet jefunden</h2>
            <p>Ooch nach Bedeutung passt keen Wort so richtig. Magste et anders beschreiben?</p>
          </template>
          <template v-else>
            <h2>Nüscht jefunden für „{{ view.q }}“</h2>
            <p>Weder im Wort noch in den Bedeutungen.</p>
          </template>
          <p v-if="view.meinste.length" class="maybe">
            <span class="label">Meinste</span>
            <a v-for="s in view.meinste" :key="s.slug" :href="`/wort/${s.slug}`">
              {{ s.wordProperties.berlinerisch }}
            </a>
          </p>
        </div>
      </div>
      <!-- The meaning search found nothing next to keyword hits (without hits the block above says it). -->
      <!-- Not a role="status": the live region below announces it once (SPEC §24). -->
      <p v-if="listShown && view?.kiNone && view.mode === 'hits'" class="ki-none">
        <b>Nüscht Passendet jefunden.</b> Ooch nach Bedeutung passt keen Wort so richtig. Magste et
        anders beschreiben?
      </p>
      <QuickSearchList
        v-if="view && listShown"
        :id="LIST_ID"
        :model="view"
        :active-id="activeId"
        :ctx
        :mobile="!wide"
        @pick="(o) => act(optionIntent(o, view!.q))"
        @remove="history.remove"
        @clear-history="clearHistory"
      />
    </div>

    <div class="foot">
      <template v-if="footMode === 'idle'">
        <nav class="links" aria-label="Mehr">
          <a :href="randomHref"><IconShuffle aria-hidden="true" />Zufälliges Wort</a>
          <a href="/wort-vorschlagen"><IconPlus aria-hidden="true" />Wort vorschlagen</a>
        </nav>
        <span v-if="onHistory" class="hint"><kbd>Entf</kbd> aus Verlauf entfernen</span>
      </template>
      <template v-else>
        <span class="hint">
          <kbd><IconUp aria-label="Pfeil hoch" /></kbd
          ><kbd><IconDown aria-label="Pfeil runter" /></kbd>
          navigieren
        </span>
        <span class="hint"
          ><kbd><IconEnter aria-label="Enter" /></kbd> öffnen</span
        >
        <span class="hint">
          <kbd>{{ modKey }}</kbd><kbd><IconEnter aria-label="Enter" /></kbd> alle Treffer
        </span>
      </template>
      <span class="spacer" />
      <a class="full" :href="fullHref">
        {{ footMode === "hits" ? "Zur Suchseite" : "Alle Wörter A–Z" }}
        <IconArrow aria-hidden="true" />
      </a>
    </div>

    <p class="u-sr-only" aria-live="polite">{{ announced }}</p>
    <!-- Only with Chrome's LanguageModel (detected in onMounted): no KI component, no KI chunk without it. -->
    <QuickSearchKi v-if="ai" ref="ki" :availability="ai" :state="kiState" :find="findCandidates" />
  </div>
</template>

<script setup lang="ts">
import type { Availability } from "@lib/search/semantic";
import type { SearchState } from "@lib/search/state";

import BerlinerBaer from "@components/kalle/BerlinerBaer.vue";
import { useSearchHistory } from "@composables/useSearchHistory";
import { useSearchIndex } from "@composables/useSearchIndex";
import { searchUrl } from "@composables/useSearchState";
import { useSearchTracking } from "@composables/useSearchTracking";
import {
  activeDescendant,
  type KiState,
  keyIntent,
  moveActive,
  optionIntent,
  quickModel,
  type QuickIntent,
  type QuickModel,
  withKi,
} from "@lib/search/quick";
import { quickContext } from "@lib/search/quickContext";
import { type SearchContext, semanticCandidates } from "@lib/search/run";
import { EMPTY_STATE } from "@lib/search/state";
import { MAX_QUERY } from "@lib/search/url";
import { reportError } from "@utils/reportError.ts";
import { useEventListener, useThrottleFn } from "@vueuse/core";
import { navigate } from "astro:transitions/client";
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onMounted,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from "vue";

import type QuickSearchKiType from "./QuickSearchKi.vue";

import QuickSearchList from "./QuickSearchList.vue";
import SearchLoadState from "./SearchLoadState.vue";

/** Field, list and footer of the quick search dialog (SPEC §20–§24); the dialog itself is QuickSearch.vue. */
const props = defineProps<{ open: boolean; wide: boolean }>();
const emit = defineEmits<{ close: [] }>();

const LIST_ID = "schnellsuche-liste";
const TYPE_DEBOUNCE = 120; // SPEC §21.2
const SKELETON_AFTER = 300; // SPEC §21.5
const ANNOUNCE_EVERY = 500; // SPEC §24

// Lazy: it pulls in the KI module, which only Chrome with `LanguageModel` may load.
const QuickSearchKi = defineAsyncComponent(() => import("./QuickSearchKi.vue"));
const IconSearch = defineAsyncComponent(() => import("virtual:icons/lucide/search"));
const IconX = defineAsyncComponent(() => import("virtual:icons/lucide/x"));
const IconShuffle = defineAsyncComponent(() => import("virtual:icons/lucide/shuffle"));
const IconPlus = defineAsyncComponent(() => import("virtual:icons/lucide/plus"));
const IconArrow = defineAsyncComponent(() => import("virtual:icons/lucide/arrow-right"));
const IconUp = defineAsyncComponent(() => import("virtual:icons/lucide/arrow-up"));
const IconDown = defineAsyncComponent(() => import("virtual:icons/lucide/arrow-down"));
const IconEnter = defineAsyncComponent(() => import("virtual:icons/lucide/corner-down-left"));

const modKey = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Strg";

const field = useTemplateRef("field");
const input = ref("");
const debounced = ref("");
let typeTimer: ReturnType<typeof setTimeout> | undefined;
// Own debounce (not refDebounced): an empty field resets it at once, so old results never flash after clear/reopen.
watch(input, (v) => {
  clearTimeout(typeTimer);
  if (!v) debounced.value = "";
  else typeTimer = setTimeout(() => (debounced.value = v), TYPE_DEBOUNCE);
});
// Clearing is instant (Esc, X, reopen): the empty state needs no debounce.
const query = computed(() => (input.value.trim() ? debounced.value.trim() : ""));

const history = useSearchHistory();
const ctx = shallowRef<SearchContext>({ trendRanks: new Map() });
const model = shallowRef<QuickModel>();
const active = ref(-1);
/* Meaning search (SPEC §21.4): only where Chrome's on-device model exists. `LanguageModel` is checked before
   anything of it is imported, so other browsers load no KI chunk and render no KI component. */
const ai = ref<Exclude<Availability, "unavailable">>();
const ki = useTemplateRef<InstanceType<typeof QuickSearchKiType>>("ki");
let detectId = 0;
/** The newest probe wins. A failed probe keeps the last known state: only a definitive „unavailable“ clears it. */
async function detect() {
  if (!("LanguageModel" in self)) return;
  const id = ++detectId;
  try {
    const { detectAvailability } = await import("@lib/search/semantic");
    const a = await detectAvailability();
    if (id !== detectId) return;
    ai.value = a === "unavailable" ? undefined : a;
    // A „download?“ confirm from before a bfcache restore or another tab's download is stale once the model is there.
    if (a === "available" && ki.value?.mode === "laden") ki.value.cancel();
  } catch (error) {
    if (navigator.onLine) reportError(error); // offline is expected, not a bug
  }
}
onMounted(detect);
// Back from bfcache the dialog is restored as it was: the model may be downloaded (or gone) by now.
useEventListener("pageshow", (e: PageTransitionEvent) => e.persisted && void detect());
/** The typed text, not the debounced query: Shift+Enter right after typing searches what is typed. */
const kiState = computed<SearchState>(() => ({ ...EMPTY_STATE, q: input.value.trim() }));
const PHASES = {
  fehler: "error",
  fertig: "done",
  laden: "download",
  laeuft: "running",
  leer: "done", // an answer without a word: withKi turns it into „Nüscht Passendet jefunden“
} as const;
const kiView = computed((): KiState | undefined => {
  const k = ki.value;
  const phase = k && PHASES[k.mode as keyof typeof PHASES];
  return phase ? { hits: k.hits, phase, progress: k.progress, q: kiState.value.q } : undefined;
});
const view = computed(() => model.value && withKi(model.value, kiView.value));
const activeId = computed(() =>
  view.value ? activeDescendant(view.value, active.value) : undefined,
);
const randomHref = ref("/wort");

const { index, load, loadError, online, settled } = useSearchIndex(() => {
  pickRandom();
  void run();
});
const track = useSearchTracking();

const announced = ref("");
// Cleared first: a screen reader ignores the same text set twice in a row.
const announce = useThrottleFn(
  async (text: string) => {
    announced.value = "";
    await nextTick();
    announced.value = text;
  },
  ANNOUNCE_EVERY,
  true,
);

/** A failed `quickModel` (not the index load): cleared by the next successful run. */
const runError = ref(false);
const failed = computed(() => loadError.value || runError.value);
const retry = () => (loadError.value ? void load() : void run());

/* A newer run wins. */
let runId = 0;
async function run(q = query.value): Promise<QuickModel | undefined> {
  const id = ++runId;
  const idx = index.value;
  if (!idx) return; // loading: the index runs it once it is there
  try {
    const next = await quickModel(idx.db, idx.entries, q, ctx.value, {
      history: history.recent.value,
      ki: !!ai.value,
    });
    if (id !== runId) return;
    runError.value = false;
    model.value = next;
    active.value = next.active;
    track(q, next.total); // before the empty early return: the tracker ignores "" and resets its repeat guard
    if (!q) return next;
    void announce(
      next.mode === "none" ? "Keene Treffer" : `${next.total.toLocaleString("de")} Treffer`,
    );
    return next;
  } catch (error) {
    if (id !== runId) return;
    reportError(error);
    runError.value = true;
  }
}
watch([query, ctx, history.recent, ai], () => void run());

/** Waits for the index while it loads; without one (failed, offline) the KI row shows its error state. */
async function findCandidates(s: SearchState) {
  if (!index.value) await settled();
  // An empty index is a cold one, not „no candidates“: the row shows its error state (retryable).
  if (!index.value?.entries.length)
    throw new Error("search index unavailable for the meaning search");
  return semanticCandidates(index.value.db, index.value.entries, s);
}

// A finished answer puts its first word under the cursor (board: ki-fertig) and is announced.
const KI_ANNOUNCE = {
  done: "Wörter nach Bedeutung jefunden",
  error: "Hat nich jeklappt",
  running: "Ick such nach Bedeutung",
};
watch(
  () => kiView.value?.phase,
  (phase) => {
    if (!phase || phase === "download") return;
    const n = kiView.value!.hits.length;
    if (phase === "done" && n) active.value = 0;
    void announce(
      phase !== "done"
        ? KI_ANNOUNCE[phase]
        : n
          ? `${Math.min(n, 3)} ${KI_ANNOUNCE.done}`
          : "Nüscht Passendet jefunden",
    );
  },
);

/* Skeleton (SPEC §21.5): only after 300 ms without an answer, and never over old hits. */
const waiting = computed(
  () => !model.value || model.value.q !== query.value || input.value.trim() !== query.value,
);
const slow = ref(false);
let slowTimer: ReturnType<typeof setTimeout> | undefined;
watch(
  waiting,
  (now) => {
    clearTimeout(slowTimer);
    slow.value = false;
    if (now) slowTimer = setTimeout(() => (slow.value = true), SKELETON_AFTER);
  },
  { immediate: true },
);
const skeleton = computed(
  () =>
    waiting.value &&
    slow.value &&
    (!model.value || (model.value.mode === "idle" && !!input.value.trim())),
);

const listShown = computed(() => !!view.value && !skeleton.value && !failed.value);

function pickRandom() {
  const entries = index.value?.entries;
  const pick = entries?.[Math.floor(Math.random() * entries.length)];
  randomHref.value = pick ? `/wort/${pick.slug}` : "/wort";
}

watch(
  () => props.open,
  (open) => {
    if (!open) return void ki.value?.cancel(); // a closed dialog drops a running or finished answer
    // SPEC §19: empty field on every open.
    input.value = "";
    active.value = model.value?.mode === "idle" ? -1 : active.value;
    pickRandom();
    if (!index.value) void load();
    if (ai.value !== "available") void detect(); // the persisted dialog outlives a finished model download
    void quickContext().then((c) => (ctx.value = c));
    void nextTick(() => field.value?.focus());
  },
  { immediate: true },
);

watch(activeId, async (id) => {
  if (!id) return;
  await nextTick();
  document.getElementById(id)?.scrollIntoView?.({ block: "nearest" });
});

const footMode = computed(() => view.value?.mode ?? (input.value.trim() ? "hits" : "idle"));
const fullHref = computed(() =>
  footMode.value === "hits" ? searchUrl({ ...EMPTY_STATE, q: input.value.trim() }) : "/wort",
);
const onHistory = computed(() => view.value?.options[active.value]?.kind === "history");

function clear() {
  input.value = "";
  field.value?.focus();
}

function clearHistory() {
  history.clear();
  field.value?.focus();
}

/** Runs what a key or a click chose (SPEC §19: the query goes into the history when a hit or action is chosen). */
function act(intent: QuickIntent) {
  switch (intent.type) {
    case "fill":
      input.value = intent.term;
      field.value?.focus();
      return;
    case "remove-history":
      history.remove(intent.term);
      active.value = -1;
      return;
    case "ki":
      // Running: nothing (the row is the progress). Asked for the download: Enter confirms it.
      if (ki.value?.mode === "laeuft") return;
      if (ki.value?.mode === "laden") void ki.value.run();
      else ki.value?.start();
      return;
    default:
      // „Meinste“ pills and footer links are plain links and deliberately not saved (SPEC §26.1).
      history.save(model.value?.q ?? "");
      emit("close");
      void navigate(intent.href);
  }
}

async function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") {
    // SPEC §23: the first Esc clears the field, the next one is the dialog's close request.
    if (input.value) {
      e.preventDefault();
      clear();
    }
    return;
  }
  let m = view.value;
  if (e.target !== field.value) return;
  if (!m) {
    // Still loading (a failure shows its own strip): say that the Enter was not lost.
    if (e.key === "Enter" && input.value.trim() && !failed.value)
      void announce("Wörter werden noch jeladen …");
    return;
  }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    active.value = moveActive(active.value, e.key === "ArrowDown" ? 1 : -1, m.options.length);
    return;
  }
  const { ctrlKey, key, metaKey, shiftKey } = e; // read before the await: the event is recycled afterwards
  const typed = input.value.trim();
  const stale = key === "Enter" && m.q !== typed; // inside the debounce the model still answers the old input
  if (stale) {
    e.preventDefault();
    const fresh = await run(typed);
    m = fresh && withKi(fresh, kiView.value);
    if (!m || input.value.trim() !== typed) return;
  }
  const intent = keyIntent(m, stale ? m.active : active.value, { ctrlKey, key, metaKey, shiftKey });
  if (!intent) return;
  e.preventDefault();
  act(intent);
}
</script>
