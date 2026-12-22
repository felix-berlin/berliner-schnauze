<template>
  <VList
    class="c-pwa-cache-files"
    :data="entries"
    :style="{ blockSize: `min(${entries.length * ROW}px, 216px)` }"
    role="group"
    tabindex="0"
    :aria-label="`Inhalt von ${title}`"
  >
    <template #default="{ item }">
      <div class="file" :title="item.url">
        <span class="path">{{ formatUrl(item.url) }}</span>
        <span class="meta">{{ meta(item) }}</span>
      </div>
    </template>
  </VList>
</template>

<script setup lang="ts">
import { type CacheEntry, formatUrl } from "@composables/useCacheStorage";
import { formatBytes } from "@lib/offlineData.ts";
import { VList } from "virtua/vue";

defineProps<{ entries: CacheEntry[]; title: string }>();

const ROW = 30; // px per line, only to size a short list

const age = (date: Date): string => {
  const minutes = Math.floor((Date.now() - date.getTime()) / 60_000);
  if (minutes < 1) return "gerade eben";
  if (minutes < 60) return `vor ${minutes} Min.`;
  if (minutes < 1440) return `vor ${Math.floor(minutes / 60)} Std.`;
  return `vor ${Math.floor(minutes / 1440)} Tg.`;
};

const meta = ({ date, size }: CacheEntry): string =>
  [size !== null && formatBytes(size), date && age(date)].filter(Boolean).join(", ");
</script>

<style lang="scss">
@use "@styles/components/pwa-cache-files";
</style>
