<template>
  <WindowVirtualizer
    id="treffer"
    ref="virtualizer"
    v-slot="{ item: row, index }"
    :data="rows"
    :ssr-count="ssrCount"
    :key="generation"
    :item-size="ROW_ESTIMATE"
    :style="mounted ? undefined : SERVER_FLOW"
    class="c-hit-list"
    role="listbox"
    aria-label="Treffer"
    @scroll="onScroll"
  >
    <!-- Keyed roots: virtua keys its items by them, so a new result set remounts rows instead of patching
         hydrated server rows by index (that left a duplicate row behind). A heading is not allowed inside a
         listbox (aria-required-children): the letter keeps the h2 look, not the role. -->
    <div v-if="row.kind === 'letter'" :key="`l-${row.letter}`" role="presentation" class="letter">
      <h2 role="none">{{ row.letter }}</h2>
      <span>{{ row.count.toLocaleString("de") }} {{ row.count === 1 ? "Wort" : "Wörter" }}</span>
    </div>
    <div
      v-else-if="row.kind === 'divider'"
      :key="`d-${row.label}`"
      role="presentation"
      class="divider"
    >
      {{ row.label }}
    </div>
    <HitRow
      v-else
      :id="`treffer-${row.hit.entry.slug}`"
      :key="row.hit.entry.slug"
      :hit="row.hit"
      :q="q"
      :active="index === activeIndex"
      :wotd="row.hit.entry.slug === wotd"
      :trend-rank="trendRanks.get(row.hit.entry.slug)"
      :scope="scope"
    />
  </WindowVirtualizer>
</template>

<script setup lang="ts">
import type { SearchState } from "@lib/search/state";
import type { ListRow } from "@lib/search/types";

import { SCROLL_TO_TOP_EVENT } from "@utils/scrollToTop";
import { defaultWindow, useEventListener, useMounted } from "@vueuse/core";
import { WindowVirtualizer } from "virtua/vue";
import { onBeforeUnmount, ref, useTemplateRef, watch } from "vue";

import HitRow from "./HitRow.vue";

const props = defineProps<{
  rows: ListRow[];
  q: string;
  activeIndex: number;
  wotd?: string;
  trendRanks: Map<string, number>;
  scope: Pick<SearchState, "area" | "age">;
  /** Rows rendered on the server (and kept until hydration). */
  ssrCount: number;
}>();
const emit = defineEmits<{ top: [index: number] }>();

const virtualizer = useTemplateRef("virtualizer");

/**
 * virtua re-measures rows while a smooth scroll passes them; the shifted offsets stop the scroll to top short.
 * After the scroll-to-top button starts one (SCROLL_TO_TOP_EVENT), finish with an instant jump if it ends anywhere
 * but the top. The same function is added each time, so a second click does not stack listeners.
 */
const finishAtTop = () => window.scrollY > 0 && window.scrollTo(0, 0);
// `defaultWindow` is undefined on the server (this setup runs there too), where VueUse adds no listener.
useEventListener(defaultWindow, SCROLL_TO_TOP_EVENT, () =>
  window.addEventListener("scrollend", finishAtTop, { once: true }),
);
onBeforeUnmount(() => window.removeEventListener("scrollend", finishAtTop));

const keyOf = (row: ListRow) =>
  row.kind === "letter"
    ? `l-${row.letter}`
    : row.kind === "divider"
      ? `d-${row.label}`
      : row.hit.entry.slug;

/**
 * A new result set remounts the virtualizer only when a row key at an index both sets share changes: virtua caches
 * row sizes and offsets by index, and WebKit kept the old offsets until its late ResizeObserver callback, so a row
 * sat 800px below its place (and axe, not seeing it on screen, found no link text). A set that only appends or
 * truncates keeps its sizes valid.
 */
const generation = ref(0);
watch(
  () => props.rows,
  (next, prev) => {
    const n = Math.min(prev.length, next.length);
    for (let i = 0; i < n; i++) {
      if (keyOf(prev[i]!) !== keyOf(next[i]!)) {
        generation.value++;
        return;
      }
    }
  },
);

/** virtua sizes unmeasured rows with this (default 40). A row is 80-90px on desktop, so the 40px default left the
 * list and the row offsets far off for the frame(s) before the ResizeObserver measured a fresh result (WebKit
 * delivers it late), and a jump to the top landed short. */
const ROW_ESTIMATE = 84;
/**
 * Until mount (server HTML, before hydration, without JS) virtua renders its rows in flow but sizes the root
 * from its 40px estimate with `contain: size`, so the real rows spilled over the footer. A fallthrough style
 * wins over the root's own: let the rows give the height until virtua measures them.
 */
const SERVER_FLOW = { contain: "none", height: "auto" };
const mounted = useMounted();

/** First row at the top of the viewport, for the register's scroll-spy. */
const onScroll = () => {
  const v = virtualizer.value;
  if (v) emit("top", v.findItemIndex(v.scrollOffset));
};

defineExpose({
  scrollToIndex: (index: number, opts: { align?: "start" | "nearest" } = { align: "nearest" }) =>
    virtualizer.value?.scrollToIndex(index, opts),
});
</script>

<style lang="scss">
@use "@styles/components/hit-list";
</style>
