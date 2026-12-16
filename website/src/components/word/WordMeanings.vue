<template>
  <ol v-if="meanings.length" class="meanings">
    <li v-for="(m, i) in shown" :key="i">
      <span v-if="i === 0" class="short">{{ m }}</span>
      <template v-else>{{ m }}</template>
    </li>
  </ol>
  <button v-if="split.hidden.length && !open" class="more" type="button" @click="expand">
    Alle {{ meanings.length }} Übersetzungen
  </button>
</template>

<script setup lang="ts">
import { trackEvent } from "@utils/analytics";
import { splitMeanings } from "@utils/wordMeanings.ts";
import { computed, ref } from "vue";

// The numbered meanings of the word head (v23 SPEC B): the first one is the gloss, from 7 on the rest sits behind a
// text button. TODO(v23): G4 Nummerierung, the numbering stays as in v22 until it is decided.
const props = defineProps<{ meanings: string[] }>();
const open = ref(false);
const split = computed(() => splitMeanings(props.meanings));
const shown = computed(() => (open.value ? props.meanings : split.value.visible));
const expand = (): void => {
  trackEvent("Word", "Meanings expanded", "", split.value.hidden.length);
  open.value = true;
};
</script>
