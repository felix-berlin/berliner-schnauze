<template>
  <div class="c-bon-hud">
    <div class="row">
      <BonHearts :lives="lives" />
      <p class="score" aria-live="polite">
        <b :key="gain" class="points" :data-state="gain > 0 ? 'gain' : undefined">{{ score }}</b>
        <span>Punkte</span>
      </p>
    </div>
    <BonStreak :streak="streak" :over="lives === 0" />
  </div>
</template>

<script setup lang="ts">
import BonHearts from "@components/games/BonHearts.vue";
import BonStreak from "@components/games/BonStreak.vue";
import { ref, watch } from "vue";

const props = defineProps<{ lives: number; score: number; streak: number }>();

// Re-keys the element, so the pop restarts on every gain.
const gain = ref(0);
watch(
  () => props.score,
  (now, was) => now > was && gain.value++,
);
</script>

<style lang="scss">
@use "@styles/components/bon-hud";
</style>
