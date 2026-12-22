<template>
  <ol class="c-bon-placement" role="list">
    <li v-for="e in around" :key="e.rank" class="row" :aria-current="e.isMe ? 'true' : undefined">
      <span class="rank" :data-state="e.rank <= 3 ? 'top' : undefined">
        <span class="u-sr-only">Platz</span> {{ e.rank }}
      </span>
      <span class="name">
        {{ e.name }}<template v-if="e.tag"> #{{ e.tag }}</template>
        <small v-if="e.isMe">(du)</small>
      </span>
      <b class="score">{{ e.score.toLocaleString("de-DE") }}</b>
    </li>
  </ol>
</template>

<script setup lang="ts">
import type { PublicEntry } from "@services/bonLeaderboardApi";

/** A short piece of the ranking: around the own row on the result, the first three on the start. */
defineProps<{ around: PublicEntry[] }>();
</script>

<style lang="scss">
@use "@styles/components/bon-placement";
</style>
