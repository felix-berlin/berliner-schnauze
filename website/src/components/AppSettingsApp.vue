<template>
  <section class="section" aria-labelledby="settings-app">
    <h2 id="settings-app">App und offline</h2>
    <ul class="rows" role="list">
      <li v-if="isInstalled">
        <div>
          <p class="title">Als App installiert</p>
          <p class="note">Du nutzt gerade die App.</p>
        </div>
      </li>
      <li v-else-if="canInstall">
        <div>
          <p class="title">Als App installieren</p>
          <p class="note">
            Die Schnauze bekommt ein eigenes Symbol auf deinem Gerät. Ganz ohne Store.
          </p>
        </div>
        <button type="button" class="c-button" data-variant="outline" @click="triggerPwaInstall()">
          <IconDownload class="icon" aria-hidden="true" width="18" height="18" />
          Installieren
        </button>
      </li>
      <li class="linked">
        <a href="/settings/cache">
          <span class="title">Offline-Daten</span>
          <span class="note">
            Was auf diesem Gerät liegt und was ohne Netz geht.
            <template v-if="size">Zurzeit <b>{{ size }}</b>.</template>
          </span>
        </a>
        <IconChevron class="arrow" aria-hidden="true" width="20" height="20" />
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { readBuckets } from "@composables/useCacheStorage.ts";
import { groupBuckets, totalLabel } from "@lib/offlineData.ts";
import { useStore } from "@nanostores/vue";
import {
  $installPrompt,
  $isPwaInstalled,
  $showInstallButton,
  triggerPwaInstall,
} from "@stores/installApp.ts";
import { defineAsyncComponent, onMounted, ref } from "vue";

const IconChevron = defineAsyncComponent(() => import("virtual:icons/lucide/chevron-right"));
const IconDownload = defineAsyncComponent(() => import("virtual:icons/lucide/download"));

useStore($installPrompt); // its onMount sets $isPwaInstalled (as in InstallApp.vue)
const isInstalled = useStore($isPwaInstalled);
const canInstall = useStore($showInstallButton);

const size = ref("");
onMounted(async () => {
  try {
    size.value = totalLabel(groupBuckets(await readBuckets()));
  } catch {
    // No Cache API or unreadable: the sentence stays out.
  }
});
</script>
