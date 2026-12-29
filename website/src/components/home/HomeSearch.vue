<template>
  <form class="c-home-search" role="search" method="get" action="/wort" @submit="onSubmit">
    <label :for="inputId" class="u-sr-only">Wort suchen</label>
    <IconSearch class="lens" aria-hidden="true" />
    <input
      :id="inputId"
      ref="field"
      v-model="query"
      type="search"
      name="q"
      role="combobox"
      aria-autocomplete="list"
      :aria-controls="listId"
      :aria-expanded="showList"
      :aria-activedescendant="activeId"
      :placeholder="placeholder"
      :maxlength="MAX_QUERY"
      autocomplete="off"
      autocapitalize="none"
      spellcheck="false"
      enterkeyhint="search"
      @focus="onFocus"
      @blur="open = false"
      @keydown="onKeydown"
    />
    <button v-if="query" type="button" class="clear" aria-label="Eingabe löschen" @click="clear">
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4 4l8 8M12 4l-8 8" />
      </svg>
    </button>
    <!-- aria-label keeps the name when the text is hidden below 808px. -->
    <button type="submit" class="submit" aria-label="Suchen">
      <IconSearch aria-hidden="true" />
      <span>Suchen</span>
    </button>

    <!-- mousedown.prevent: clicks in the popup keep the focus (and the list) in the field. -->
    <div v-if="showList && result" class="popup" @mousedown.prevent>
      <div :id="listId" role="listbox" aria-label="Vorschläge">
        <template v-for="group in groups" :key="group.key">
          <div v-if="group.hits.length" role="group" :aria-labelledby="`${listId}-${group.key}`">
            <div :id="`${listId}-${group.key}`" class="label" role="presentation">
              {{ group.label }}
            </div>
            <a
              v-for="hit in group.hits"
              :id="optionId(hit.index)"
              :key="hit.slug"
              role="option"
              tabindex="-1"
              :aria-selected="hit.index === active"
              :href="routeToWord(hit.slug)"
              @click="trackHit(hit.slug, hit.index)"
            >
              <b><MarkedText :parts="lemmaParts(group.key, hit.lemma)" /></b>
              <span><MarkedText :parts="meaningParts(group.key, hit.meaning)" /></span>
              <kbd v-if="hit.index === active" aria-hidden="true">Enter</kbd>
            </a>
          </div>
        </template>
      </div>
      <a v-if="ai && isDescription(result.q)" class="all" :href="searchUrl(result.q)"
        ><IconSparkles aria-hidden="true" /> Nach Bedeutung suchen</a
      >
      <a class="all" :href="searchUrl(result.q)"
        >{{ result.count === 1 ? "1" : `Alle ${result.count}` }} Treffer für „{{ result.q }}“
        <IconArrowRight aria-hidden="true"
      /></a>
      <p class="keys" aria-hidden="true">
        <kbd>↑</kbd><kbd>↓</kbd> auswählen · <kbd>Enter</kbd> öffnen · <kbd>Esc</kbd> schließen
      </p>
    </div>

    <!-- Always rendered, so screen readers pick up the no-hit and error messages when they appear. -->
    <div role="status">
      <div v-if="showFailed" class="popup" @mousedown.prevent>
        <p class="none">
          <b>Die Suche is jerade nich erreichbar.</b>
          <span>Versuch's jleich nochmal.</span>
        </p>
      </div>
      <div v-if="showNoHit && result" class="popup" @mousedown.prevent>
        <p class="none">
          <b>Nüscht jefunden für „{{ result.q }}“</b>
          <span v-if="result.words.length">Aber Wörter daraus: {{ result.words.join(", ") }}</span>
          <span v-if="result.similar.length"
            >Meintest du
            <template v-for="(word, i) in result.similar" :key="word.slug"
              ><template v-if="i > 0"> oder </template
              ><a :href="routeToWord(word.slug)">{{ word.lemma }}</a></template
            >?</span
          >
        </p>
        <a v-if="result.words.length" class="all" :href="searchUrl(result.q)"
          >Wort für Wort nachschlagen <IconArrowRight aria-hidden="true"
        /></a>
        <a v-if="ai && isDescription(result.q)" class="all" :href="searchUrl(result.q)"
          ><IconSparkles aria-hidden="true" /> Nach Bedeutung suchen</a
        >
        <a class="add" :href="suggestUrl(result.q)">
          <IconPlus aria-hidden="true" />
          <span
            ><b>„{{ result.q }}“ als Wort vorschlagen</b
            ><small>Kennste dit? Dann trag et ein.</small></span
          >
        </a>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import type { AlternativeHit, HomeHit } from "@utils/homeSearch.ts";

import MarkedText from "@components/search/MarkedText.ts";
import { useAiAvailability } from "@composables/useAiAvailability";
import { useSearchTracking } from "@composables/useSearchTracking";
import { isDescription, terms } from "@lib/search/query";
import { prepareRanking } from "@lib/search/rank";
import { runSearch } from "@lib/search/run";
import { EMPTY_STATE } from "@lib/search/state";
import { MAX_QUERY } from "@lib/search/url";
import { fetchSearchIndex } from "@services/searchIndex.ts";
import { getWordDb } from "@services/wordSearchDb.ts";
import { trackEvent } from "@utils/analytics";
import { isEditableTarget, routeToWord } from "@utils/helpers.ts";
import {
  ALTERNATIVE_LABEL,
  groupHits,
  highlight,
  MIN_QUERY,
  navigate,
  searchUrl,
  suggestUrl,
} from "@utils/homeSearch.ts";
import { reportError } from "@utils/reportError.ts";
import { useEventListener, useMediaQuery, useMounted, watchDebounced } from "@vueuse/core";
import { computed, defineAsyncComponent, ref, shallowRef, useId, useTemplateRef } from "vue";

// TODO(startseite): the header search modal stays as is; whether this list replaces it on the start page is open (docs/design/startseite-v20/SPEC.md §8).

const IconSearch = defineAsyncComponent(() => import("virtual:icons/lucide/search"));
const IconArrowRight = defineAsyncComponent(() => import("virtual:icons/lucide/arrow-right"));
const IconPlus = defineAsyncComponent(() => import("virtual:icons/lucide/plus"));
const IconSparkles = defineAsyncComponent(() => import("virtual:icons/lucide/sparkles"));

type Result = {
  alternative: AlternativeHit[];
  count: number;
  lemma: HomeHit[];
  /** What the hits answer: the query, maybe without its articles. */
  marks: string;
  meaning: HomeHit[];
  q: string;
  similar: Pick<HomeHit, "lemma" | "slug">[];
  /** The words of an unknown sentence that have an entry of their own. */
  words: string[];
};

const { ai } = useAiAvailability();
const NO_CONTEXT = { trendRanks: new Map<string, number>() }; // only the sorts of the search page read it

const field = useTemplateRef("field");
const inputId = useId();
const listId = `${inputId}-list`;
const optionId = (index: number) => `${listId}-${index}`;

// The server renders the short one, the long one only after hydration (no mismatch), like the search page.
const mounted = useMounted();
const wide = useMediaQuery("(min-width: 808px)");
const placeholder = computed(() =>
  mounted.value && wide.value ? "Wat suchste? Wort, Satz oder Bedeutung" : "Wort oder Satz",
);

const query = ref("");
const open = ref(false);
const active = ref(-1);
const result = shallowRef<null | Result>(null);
const trackSearch = useSearchTracking("Home Search");
/** `index` is the 0-based option index (the same one `active` uses). */
const trackHit = (slug: string, index: number): void =>
  trackEvent("Search", "Result clicked", slug, index + 1);
const failed = ref(false);
let reported = false; // one Sentry report per page, not one per debounced keystroke

const KINDS = ["spelling", "short", "family", "none"] as const;

const options = computed(() =>
  result.value
    ? [
        ...result.value.lemma,
        ...result.value.meaning,
        // Same order as the groups: one group per kind.
        ...KINDS.flatMap((k) => result.value!.alternative.filter((h) => (h.kind ?? "none") === k)),
      ]
    : [],
);
const visible = computed(
  () => open.value && !!result.value && query.value.trim().length >= MIN_QUERY,
);
const showList = computed(() => visible.value && options.value.length > 0);
const showFailed = computed(() => failed.value && query.value.trim().length >= MIN_QUERY);
const showNoHit = computed(() => visible.value && result.value?.count === 0);
const activeId = computed(() =>
  showList.value && active.value >= 0 ? optionId(active.value) : undefined,
);

const groups = computed(() => {
  const { alternative = [], lemma = [], meaning = [] } = result.value ?? {};
  const indexed = (hits: HomeHit[], offset: number) =>
    hits.map((hit, i) => ({ ...hit, index: offset + i }));
  let offset = lemma.length + meaning.length;
  // One group per kind of the alternative word, in the order of the labels; no kind (v18 entry) reads "Gefunden über".
  const byKind = KINDS.map((kind) => {
    const hits = indexed(
      alternative.filter((h) => (h.kind ?? "none") === kind),
      offset,
    );
    offset += hits.length;
    return { hits, key: `alt-${kind}`, label: ALTERNATIVE_LABEL[kind] };
  });
  return [
    { hits: indexed(lemma, 0), key: "lemma", label: "Berlinerisch" },
    { hits: indexed(meaning, lemma.length), key: "meaning", label: "Gefunden über Hochdeutsch" },
    ...byKind,
  ];
});

// Lemma hits mark the lemma, meaning hits mark the meaning (SPEC §8).
const lemmaParts = (key: string, text: string) =>
  key === "lemma" ? highlight(text, result.value?.marks ?? "") : [{ mark: false, text }];
const meaningParts = (key: string, text: string) =>
  key === "meaning" || key.startsWith("alt-")
    ? highlight(text, result.value?.marks ?? "")
    : [{ mark: false, text }];

/** The index the search page uses, with its ranking prepared in slices; both are built once per page. */
async function loadIndex() {
  const [db, entries] = await Promise.all([getWordDb(), fetchSearchIndex()]);
  await prepareRanking(entries);
  return { db, entries };
}

async function answer(raw: string) {
  const q = raw.trim();
  failed.value = false;
  if (q.length < MIN_QUERY) {
    result.value = null;
    trackSearch("", 0); // cleared, or one letter left: that ends the search
    return;
  }
  try {
    const { db, entries } = await loadIndex();
    // Without letters the search page lists every word: here that is no hit.
    const found = terms(q).length
      ? await runSearch(db, entries, { ...EMPTY_STATE, q }, NO_CONTEXT)
      : undefined;
    if (q !== query.value.trim()) return; // a newer input has taken over
    const hits = (found?.rows ?? []).flatMap((row) => (row.kind === "hit" ? [row.hit] : []));
    // Only sound-alikes: that is „Meintest du“, like in the header search.
    const alike = hits.every(({ tier }) => tier === 5);
    const similar = hits.length ? hits.map(({ entry }) => entry) : (found?.suggestions ?? []);
    result.value = {
      count: alike ? 0 : hits.length,
      marks: found?.q ?? "",
      q,
      similar: similar.slice(0, 3).map(({ slug, wordProperties }) => ({
        lemma: wordProperties.berlinerisch,
        slug,
      })),
      words: (found?.sentence ?? []).flatMap((w) => (w.hits.length ? [w.term] : [])),
      // Sound-alikes would stand above a meaning hit; the search page lists them at the end.
      ...groupHits(
        hits.filter(({ tier }) => tier < 5),
        found?.q ?? q,
      ),
    };
    trackSearch(q, hits.length);
    active.value = -1;
    open.value = document.activeElement === field.value;
  } catch (err) {
    failed.value = true;
    result.value = null;
    if (!reported) {
      reported = true;
      reportError(err);
    }
  }
}

watchDebounced(query, (q) => void answer(q), { debounce: 150 });

function onFocus() {
  if (failed.value) return void answer(query.value); // try the same text again
  // Lazy: the index loads on first focus, never on mount. Errors surface on the next search.
  loadIndex().catch((err: unknown) => console.error("[HomeSearch] index preload failed:", err));
  if (result.value) open.value = true;
}

function submit() {
  const q = query.value.trim();
  if (q) navigate(searchUrl(q));
}

function onSubmit(event: Event) {
  event.preventDefault();
  submit();
}

function clear() {
  query.value = "";
  result.value = null;
  active.value = -1;
  field.value?.focus();
}

function onKeydown(event: KeyboardEvent) {
  const count = options.value.length;
  switch (event.key) {
    case "ArrowDown":
    case "ArrowUp": {
      if (!count || !result.value) return;
      event.preventDefault();
      open.value = true;
      const step = event.key === "ArrowDown" ? 1 : -1;
      active.value =
        active.value < 0 ? (step > 0 ? 0 : count - 1) : (active.value + step + count) % count;
      break;
    }
    case "Enter": {
      // IME confirmation (keyCode 229 covers Safari's out-of-order compositionend).
      if (event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      const hit = showList.value ? options.value[active.value] : undefined;
      if (hit) {
        trackHit(hit.slug, active.value);
        navigate(routeToWord(hit.slug));
      } else submit();
      break;
    }
    case "Escape": {
      // ARIA APG combobox: the first Esc closes the list, the next clears the field.
      if (visible.value) {
        event.preventDefault();
        open.value = false;
        active.value = -1;
      } else if (query.value) {
        event.preventDefault();
        clear();
      }
      break;
    }
  }
}

// "/" focuses the field unless a field already has focus. Window capture runs before the header's
// window bubble listener; stopping it there keeps the search modal closed. The default target
// (window) is SSR-safe: VueUse skips it on the server.
useEventListener(
  "keydown",
  (event: KeyboardEvent) => {
    if (event.key !== "/" || event.repeat || isEditableTarget(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    field.value?.focus();
  },
  { capture: true },
);
</script>

<style lang="scss">
@use "@styles/components/home-search";
</style>
