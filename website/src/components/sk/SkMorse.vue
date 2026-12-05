<template>
  <span class="sk-morse" aria-hidden="true" :style="{ '--w': w }">
    <i
      v-for="(s, i) in symbols"
      :key="i"
      :class="{ l: s.sym === 'dash', g: !!s.gap }"
      :style="{ '--dl': `${s.start * UNIT_MS}ms` }"
    />
  </span>
</template>

<script lang="ts">
import { morse } from "@lib/morse";

// Constant: computed once per module, not per instance.
const UNIT_MS = 110;
const symbols = morse("WART").symbols;
</script>

<script setup lang="ts">
// At most one per page, below the word (skeleton SPEC §3). The symbols come from the same function as the Morse
// underline of the word page (lib/morse.ts), only with the SPEC's unit of 110 ms instead of 150.
withDefaults(defineProps<{ w?: string }>(), { w: "4.2em" });
</script>
