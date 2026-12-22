<template>
  <span
    :key="hit"
    class="c-bon-hearts"
    :data-state="hit > 0 ? 'hit' : undefined"
    role="img"
    :aria-label="`Noch ${lives} Leben von ${LIVES}`"
  >
    <svg
      v-for="i in LIVES"
      :key="i"
      class="life"
      :data-state="i > lives ? 'lost' : undefined"
      width="28"
      height="28"
      viewBox="0 0 24 24"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path
        d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
      />
    </svg>
  </span>
</template>

<script setup lang="ts">
import { LIVES } from "payload-app/bon-rules";
import { ref, watch } from "vue";

const props = defineProps<{ lives: number }>();

// Re-keys the element, so the wobble restarts on every lost life.
const hit = ref(0);
watch(
  () => props.lives,
  (now, was) => now < was && hit.value++,
);
</script>

<style lang="scss">
@use "@styles/components/bon-hearts";
</style>
