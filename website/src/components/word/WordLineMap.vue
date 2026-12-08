<template>
  <div class="c-line-map">
    <div class="plan" :data-open="open || undefined" :data-solo="lines.length === 1 || undefined">
      <div
        v-for="line in lines"
        :key="line.type"
        class="row"
        :aria-label="`${line.label}, ${line.stations.length} ${line.stations.length === 1 ? 'Wort' : 'Wörter'}`"
        :data-type="line.type"
        role="group"
      >
        <p class="label"><i class="mark" aria-hidden="true" />{{ line.label }}</p>
        <div class="wrap" :data-rows="rowsOf(line).length">
          <template v-for="(row, i) in rowsOf(line)" :key="i">
            <!-- Between the two rows: the second list is the last child of the wrap, CSS ends its line at the ring. -->
            <span v-if="i === 1" class="bend" aria-hidden="true" />
            <ul class="stations" :data-second="i === 1 || undefined">
              <li v-for="s in row" :key="s.name + (s.url ?? '')" class="station">
                <a v-if="s.url" class="name" :href="s.url">{{ s.name }}</a>
                <span v-else class="name">{{ s.name }}</span>
                <small v-if="s.translation" class="translation">{{ s.translation }}</small>
                <small v-if="s.credit" class="translation">{{ s.credit }}</small>
              </li>
            </ul>
          </template>
        </div>
      </div>
    </div>
    <p v-if="sorted" class="sort">Alphabetisch sortiert</p>
    <button v-if="capped && !open" class="more" type="button" @click="open = true">
      Alle {{ total }} zeigen
    </button>
  </div>
</template>

<script setup lang="ts">
import type { Line, Station } from "@lib/lineMap.ts";

import { computed, ref } from "vue";

const props = defineProps<{ lines: Line[] }>();

const PER_ROW = 4;
const MAX_CLOSED = 8; // two rows (SPEC §E)

const open = ref(false);
const total = computed(() => props.lines.reduce((n, l) => n + l.stations.length, 0));
const capped = computed(() => props.lines.some((l) => l.stations.length > MAX_CLOSED));
// A line writes the rule of the order into the page, so it is named once at least one has several stops.
const sorted = computed(() => props.lines.some((l) => l.stations.length > 1));

// Closed: at most two rows of four. Opened ("Alle n zeigen"): one vertical list, the narrow build.
const rowsOf = (line: Line): Station[][] => {
  if (open.value) return [line.stations];
  const shown = line.stations.slice(0, MAX_CLOSED);
  return shown.length > PER_ROW ? [shown.slice(0, PER_ROW), shown.slice(PER_ROW)] : [shown];
};
</script>

<style lang="scss">
@use "@styles/components/line-map";
</style>
