<template>
  <div class="details">
    <BaseAccordion>
      <AccordionItem>
        <AccordionTrigger>Technische Details</AccordionTrigger>
        <AccordionContent>
          <dl class="c-pwa-cache-details">
            <template v-for="[term, value] in rows" :key="term">
              <dt>{{ term }}</dt>
              <dd>{{ value }}</dd>
            </template>
          </dl>
        </AccordionContent>
      </AccordionItem>
    </BaseAccordion>
  </div>
</template>

<script setup lang="ts">
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  BaseAccordion,
} from "@components/accordion";
import {
  formatUrl,
  getEntryType,
  type StorageQuota,
  type SwInfo,
  type SwStatus,
} from "@composables/useCacheStorage";
import { type CacheGroup, formatBytes } from "@lib/offlineData.ts";
import { computed } from "vue";

const { groups, isPwaInstalled, storageQuota, swInfo } = defineProps<{
  groups: CacheGroup[];
  isPwaInstalled: boolean;
  storageQuota: StorageQuota | null;
  swInfo: SwInfo | null;
}>();

const SW_LABELS: Readonly<Record<SwStatus, string>> = {
  active: "Aktiv",
  installing: "Wird installiert",
  "not-registered": "Nicht registriert",
  "not-supported": "Nicht unterstützt",
  waiting: "Neue Version wartet",
};

const GB = 1024 ** 3;

/** „JS 1,2 MB, CSS 310,0 KB“, largest first; files without a size are left out. */
const types = computed(() => {
  const sizes = new Map<string, number>();
  for (const { contentType, size, url } of groups.flatMap((g) => g.entries)) {
    const type = getEntryType(url, contentType);
    if (size) sizes.set(type, (sizes.get(type) ?? 0) + size);
  }
  return [...sizes]
    .toSorted((a, b) => b[1] - a[1])
    .map(
      ([type, size]) => `${type === "other" ? "Andere" : type.toUpperCase()} ${formatBytes(size)}`,
    )
    .join(", ");
});

const rows = computed(() => {
  const out: [string, string][] = [];
  if (swInfo)
    out.push([
      "Service Worker",
      [SW_LABELS[swInfo.status], swInfo.scriptURL && formatUrl(swInfo.scriptURL)]
        .filter(Boolean)
        .join(", "),
    ]);
  out.push(["App", isPwaInstalled ? "Installiert" : "Nicht installiert"]);
  if (storageQuota) {
    const { quotaBytes, usedBytes } = storageQuota;
    const quota = quotaBytes >= GB ? `${Math.round(quotaBytes / GB)} GB` : formatBytes(quotaBytes);
    out.push(["Vom Browser belegt", `${formatBytes(usedBytes)} von rund ${quota}`]);
  }
  if (types.value) out.push(["Nach Dateityp", types.value]);
  return out;
});
</script>

<style lang="scss">
@use "@styles/components/pwa-cache-details";
</style>
