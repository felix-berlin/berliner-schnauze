<template>
  <section class="offline" aria-labelledby="cache-offline" :aria-busy="isLoading">
    <div class="head">
      <h2 id="cache-offline">Das geht ohne Netz</h2>
      <p class="net" role="status">
        <component :is="isOnline ? IconOnline : IconOffline" aria-hidden="true" />
        {{ isOnline ? "Du bist online" : "Du bist gerade offline" }}
      </p>
    </div>
    <div v-if="isLoading" class="placeholder"><span /></div>
    <ul v-else class="points" role="list">
      <li v-for="point in points" :key="point.title" :data-works="point.works">
        <component :is="point.works ? IconCheck : IconMinus" aria-hidden="true" />
        <div>
          <p class="title">
            <span class="u-sr-only">{{ point.works ? "Geht: " : "Geht nicht: " }}</span
            >{{ point.title }}
          </p>
          <p class="note">{{ point.text }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { OfflineState } from "@lib/offlineData.ts";

import { computed, defineAsyncComponent } from "vue";

const { state } = defineProps<{ isLoading: boolean; isOnline: boolean; state: OfflineState }>();

const IconCheck = defineAsyncComponent(() => import("virtual:icons/lucide/check"));
const IconMinus = defineAsyncComponent(() => import("virtual:icons/lucide/minus"));
const IconOffline = defineAsyncComponent(() => import("virtual:icons/lucide/wifi-off"));
const IconOnline = defineAsyncComponent(() => import("virtual:icons/lucide/wifi"));

const points = computed(() => [
  {
    text: state.search
      ? "Die ganze Wortliste ist da."
      : state.searchOutdated
        ? "Die gespeicherte Wortliste ist nicht mehr aktuell."
        : "Die Wortliste ist noch nicht geladen.",
    title: "Schnell nach Wörtern suchen",
    works: state.search,
  },
  {
    text: state.pages
      ? "Alles, was du in den letzten 24 Stunden geöffnet hast."
      : state.pagesOutdated
        ? "Die gespeicherten Seiten sind zu alt."
        : "Noch keine Seite gespeichert.",
    title: state.pages
      ? `${state.pages} ${state.pages === 1 ? "Seite" : "Seiten"} lesen`
      : "Seiten lesen",
    works: state.pages > 0,
  },
  {
    text: state.word
      ? "Stand von heute"
      : state.wordOutdated
        ? "Der gespeicherte Stand ist nicht mehr aktuell."
        : "Noch nicht geladen.",
    title: "Wort des Tages",
    works: state.word,
  },
]);
</script>
