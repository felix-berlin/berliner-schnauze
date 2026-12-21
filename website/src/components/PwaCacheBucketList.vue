<template>
  <ul class="c-pwa-cache__list u-list-reset">
    <li v-for="bucket in buckets" :key="bucket.name" class="c-pwa-cache__bucket">
      <!-- One accordion per bucket and no c- classes on its parts: any c- element between the accordion and its
           parts ends the accordion's style scope. -->
      <BaseAccordion>
        <component
          :is="bucket.urls.length > 0 ? AccordionItem : 'div'"
          :class="{ 'c-pwa-cache__bucket-item is-empty': bucket.urls.length === 0 }"
        >
          <component :is="bucket.urls.length > 0 ? AccordionTrigger : 'div'">
            <span class="c-pwa-cache__bucket-summary">
              <span class="c-pwa-cache__bucket-header">
                <span class="c-pwa-cache__bucket-name">
                  {{ getBucketDisplayName(bucket.name) }}
                </span>
                <span class="c-pwa-cache__bucket-size">
                  {{ formatBytes(bucket.totalSizeBytes) }}
                </span>
              </span>
              <span class="c-pwa-cache__bucket-meta">
                {{ bucket.urls.length }} {{ bucket.urls.length === 1 ? "Eintrag" : "Einträge" }}
                <template v-if="bucket.dateRange">
                  · neu: {{ formatRelativeTime(bucket.dateRange.lastModified) }}
                </template>
                <template
                  v-if="
                    bucket.dateRange &&
                    bucket.dateRange.oldestEntry.getTime() !==
                      bucket.dateRange.lastModified.getTime()
                  "
                >
                  · alt: {{ formatRelativeTime(bucket.dateRange.oldestEntry) }}
                </template>
              </span>
              <span v-if="bucket.typeBreakdown.length > 0" class="c-pwa-cache__bucket-types">
                <span
                  v-for="td in bucket.typeBreakdown.slice(0, 6)"
                  :key="td.type"
                  class="c-pwa-cache__type-pill"
                >
                  {{ td.type.toUpperCase() }} {{ td.count }}
                </span>
              </span>
            </span>
            <template #icon>
              <component :is="ChevronDown" width="14" height="14" />
            </template>
          </component>
          <AccordionContent v-if="bucket.urls.length > 0">
            <VList
              :data="bucket.urls"
              :style="{ height: `min(${bucket.urls.length * 28}px, 50vh)` }"
              class="c-pwa-cache__urls"
            >
              <template #default="{ item }">
                <div class="c-pwa-cache__url" :title="item.url">
                  <span class="c-pwa-cache__url-path">{{ formatUrl(item.url) }}</span>
                  <span class="c-pwa-cache__url-meta">
                    <span v-if="item.size !== null" class="c-pwa-cache__url-size">{{
                      formatBytes(item.size)
                    }}</span>
                    <span v-if="item.contentType" class="c-pwa-cache__url-type">{{
                      getEntryType(item.url, item.contentType).toUpperCase()
                    }}</span>
                    <span v-if="item.date" class="c-pwa-cache__url-age">{{
                      formatRelativeTime(item.date)
                    }}</span>
                  </span>
                </div>
              </template>
            </VList>
          </AccordionContent>
        </component>
      </BaseAccordion>
      <button
        type="button"
        class="c-pwa-cache__bucket-delete"
        :aria-label="`${getBucketDisplayName(bucket.name)} leeren`"
        @click="emit('clear-bucket', bucket.name)"
      >
        <component :is="X" width="16" height="16" />
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { CacheBucket } from "@composables/useCacheStorage";

import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  BaseAccordion,
} from "@components/accordion";
import {
  formatBytes,
  formatUrl,
  getBucketDisplayName,
  getEntryType,
} from "@composables/useCacheStorage";
import { VList } from "virtua/vue";
import { defineAsyncComponent } from "vue";

defineProps<{
  buckets: CacheBucket[];
}>();

const emit = defineEmits<{
  "clear-bucket": [name: string];
}>();

const ChevronDown = defineAsyncComponent(() => import("virtual:icons/lucide/chevron-down"));
const X = defineAsyncComponent(() => import("virtual:icons/lucide/x"));

function formatRelativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);
  if (minutes < 1) return "gerade eben";
  if (hours < 1) return `vor ${minutes} Min.`;
  if (days < 1) return `vor ${hours} Std.`;
  return `vor ${days} Tg.`;
}
</script>
