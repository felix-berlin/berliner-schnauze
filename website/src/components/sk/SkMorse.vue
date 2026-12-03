<template>
  <span class="sk-morse" aria-hidden="true" :style="{ '--w': w }">
    <i
      v-for="(s, i) in symbols"
      :key="i"
      :class="{ l: s.long, g: s.gap }"
      :style="{ '--dl': `${s.delayMs}ms` }"
    />
  </span>
</template>

<script setup lang="ts">
import { morseSymbols } from "@utils/morse";

// At most one per page, below the word (SPEC §3).
withDefaults(defineProps<{ w?: string }>(), { w: "4.2em" });
const symbols = morseSymbols("WART", 110);
</script>
