<template>
  <span class="sk-lines" :style="{ '--last': last }">
    <SkText v-for="i in n" :key="i" :w="w" />
  </span>
</template>

<script setup lang="ts">
import SkText from "./SkText.vue";

withDefaults(defineProps<{ n?: number; last?: string; w?: string }>(), {
  last: "62%",
  n: 3,
  w: "100%",
});
</script>
