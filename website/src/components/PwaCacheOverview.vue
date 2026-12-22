<template>
  <div class="c-pwa-cache">
    <p v-if="!isCacheAvailable">
      Dieser Browser kann nichts für unterwegs speichern. Nachschlagen klappt trotzdem.
    </p>
    <p v-else-if="hasError" role="alert">
      Das konnte gerade nicht gelesen werden. Lade die Seite neu.
    </p>
    <template v-else>
      <PwaCacheOffline :state="offline" :is-loading="isLoading" :is-online="isOnline" />

      <section aria-labelledby="cache-stored" :aria-busy="isLoading">
        <div class="head stored">
          <h2 id="cache-stored" ref="heading" tabindex="-1">
            {{ isEmpty ? "Noch nichts gespeichert" : "Was gespeichert ist" }}
          </h2>
          <p v-if="total" class="total"><b>{{ total }}</b> auf diesem Gerät</p>
        </div>
        <template v-if="isEmpty">
          <p class="empty">
            Schau dir ein paar Wörter an, dann füllt sich der Speicher von selbst.
          </p>
          <a class="c-button" data-variant="outline" href="/wort">Zum Wörterbuch</a>
        </template>
        <div v-else-if="isLoading" class="placeholder">
          <span v-for="n in 4" :key="n" />
        </div>
        <template v-else>
          <PwaCacheBucketList :groups="groups" :is-locked="isLocked" @clear="onClear" />
          <PwaCacheActions
            :has-rest="groups.some((g) => g.key !== 'app')"
            :is-locked="isLocked"
            :is-online="isOnline"
            :is-reloading="isReloading"
            @clear-rest="onClearRest"
            @reload="reloadAll"
          />
        </template>
      </section>

      <PwaCacheDetails
        v-if="!isLoading"
        :groups="groups"
        :is-pwa-installed="isPwaInstalled"
        :storage-quota="storageQuota"
        :sw-info="swInfo"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import type { CacheGroup } from "@lib/offlineData.ts";

import PwaCacheActions from "@components/PwaCacheActions.vue";
import PwaCacheBucketList from "@components/PwaCacheBucketList.vue";
import PwaCacheDetails from "@components/PwaCacheDetails.vue";
import PwaCacheOffline from "@components/PwaCacheOffline.vue";
import { useCacheStorage } from "@composables/useCacheStorage";
import { totalLabel } from "@lib/offlineData.ts";
import { useStore } from "@nanostores/vue";
import { $installPrompt, $isPwaInstalled } from "@stores/installApp.ts";
import { computed, nextTick, onMounted, useTemplateRef } from "vue";

const {
  clearGroup,
  clearRest,
  groups,
  hasError,
  isCacheAvailable,
  isLoading,
  isReloading,
  loadCaches,
  offline,
  onlineStatus,
  reloadAll,
  storageQuota,
  swInfo,
} = useCacheStorage();

useStore($installPrompt); // its onMount sets $isPwaInstalled (as in InstallApp.vue)
const isPwaInstalled = useStore($isPwaInstalled);

const heading = useTemplateRef<HTMLElement>("heading");
const isOnline = computed(() => onlineStatus.value === "online");
const isLocked = computed(() => !isOnline.value || isReloading.value);
const isEmpty = computed(() => !isLoading.value && groups.value.length === 0);
const total = computed(() => totalLabel(groups.value));

onMounted(async () => {
  await loadCaches();
  // First visit: the worker is still storing the app files, read again once it is done.
  if (!swInfo.value?.active) void navigator.serviceWorker?.ready.then(loadCaches);
});

async function onClear(group: CacheGroup): Promise<void> {
  const root = heading.value?.closest("section");
  const buttons = () => [...(root?.querySelectorAll<HTMLElement>("[data-clear]") ?? [])];
  // By row, not by focus: Safari does not focus a clicked button.
  const index = buttons().findIndex((b) => b.dataset.clear === group.key);
  if (!(await clearGroup(group))) return;
  await nextTick();
  // The next row moved up into the place of the deleted one.
  (buttons()[index] ?? heading.value)?.focus();
}

async function onClearRest(): Promise<void> {
  if (!(await clearRest())) return;
  await nextTick();
  heading.value?.focus();
}
</script>

<style lang="scss">
@use "@styles/components/pwa-cache";
</style>
