<template>
  <section class="c-bon-round" aria-labelledby="bon-round-title">
    <h2 id="bon-round-title" class="title">Deine Runde</h2>
    <div class="columns">
      <div v-for="column in columns" :key="column.title">
        <h3 class="sub">{{ column.title }} <span>{{ column.entries.length }}</span></h3>
        <ul class="list" role="list">
          <li v-for="(e, i) in column.shown" :key="i">
            <!-- A Berlin word is one link as a whole row. -->
            <component
              :is="e.isReal && e.slug ? 'a' : 'span'"
              :href="e.isReal && e.slug ? routeToWord(e.slug) : undefined"
              class="row"
            >
              <span>
                <b>{{ e.word }}</b>
                <span v-if="e.translation" class="note">{{ e.translation }}</span>
                <span v-else-if="e.category" class="note">
                  {{ e.category === "invented" ? "erfunden" : "Hochdeutsch" }}
                </span>
              </span>
              <ArrowIcon
                v-if="e.isReal && e.slug"
                class="arrow"
                width="20"
                height="20"
                aria-hidden="true"
              />
            </component>
          </li>
        </ul>
        <button
          v-if="column.entries.length > column.shown.length"
          class="c-textlink"
          data-variant="strong"
          type="button"
          @click="all = true"
        >
          {{ column.entries.length - column.shown.length }} weitere zeigen
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { RoundEntry } from "@composables/useBon";

import { routeToWord } from "@utils/helpers";
import ArrowIcon from "virtual:icons/lucide/chevron-right";
import { computed, ref } from "vue";

/** „Deine Runde“ (docs/design/bon-v2/SPEC.md G4): the wrong ones first; an empty column is left out. */
const props = defineProps<{ history: RoundEntry[] }>();

const KNOWN_FIRST = 5;
const all = ref(false);
const columns = computed(() => {
  const wrong = props.history.filter((e) => !e.correct);
  const right = props.history.filter((e) => e.correct);
  return [
    { entries: wrong, shown: wrong, title: "Daneben jelegen" },
    { entries: right, shown: all.value ? right : right.slice(0, KNOWN_FIRST), title: "Jewusst" },
  ].filter((c) => c.entries.length);
});
</script>

<style lang="scss">
@use "@styles/components/bon-round";
</style>
