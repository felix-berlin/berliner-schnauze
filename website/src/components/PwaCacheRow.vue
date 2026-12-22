<template>
  <span class="c-pwa-cache-row">
    <span class="text">
      <span class="title">{{ group.title }}</span>
      <span class="note">{{ group.text }}</span>
    </span>
    <span v-if="share !== null" class="bar" aria-hidden="true">
      <span :style="{ inlineSize: `${share}%` }" />
    </span>
    <span class="size">
      <b v-if="group.sizeBytes !== null">{{ formatBytes(group.sizeBytes) }}</b>
      <small>{{ count }}</small>
    </span>
  </span>
</template>

<script setup lang="ts">
import { type CacheGroup, formatBytes } from "@lib/offlineData.ts";
import { computed } from "vue";

const { group } = defineProps<{ group: CacheGroup; share: number | null }>();

const count = computed(() => {
  const n = group.entries.length;
  return `${n} ${group.unit[n === 1 ? 0 : 1]}`;
});
</script>

<style lang="scss">
@use "@styles/components/pwa-cache-row";
</style>
