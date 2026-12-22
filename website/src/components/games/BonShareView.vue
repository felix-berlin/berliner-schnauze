<template>
  <div
    ref="root"
    class="c-bon-share-view"
    data-track-content
    data-content-name="BON Share Result"
    data-content-piece="Spielergebnis"
    data-content-target="/games/berliner-oder-nicht"
  >
    <div v-if="payload" class="crumbs">
      <BonCrumbs page="Geteiltes Ergebnis" />
    </div>

    <div v-if="payload" class="inner">
      <div class="text">
        <h1 class="title">{{ payload.playerName || "Jemand" }} fordert dich raus</h1>
        <p class="lead">
          Bei „Berliner oder nich?“ entscheidest du, welche Wörter echtes Berlinerisch sind. Drei
          Fehler, dann ist Schluss. Schaffst du mehr?
        </p>
        <div class="actions">
          <a class="c-button" data-variant="primary card" :href="`${GAME}#los`"
            >Herausforderung annehmen</a
          >
          <a class="c-textlink" data-variant="strong" :href="`${GAME}/rangliste`">Rangliste</a>
        </div>
      </div>

      <div class="result">
        <span class="bear" aria-hidden="true">
          <BerlinerBaer variant="peek" :size="200" />
        </span>
        <div class="stack">
          <span class="edge" data-depth="2" aria-hidden="true" />
          <span class="edge" data-depth="1" aria-hidden="true" />
          <div class="card">
            <p class="points"><b>{{ payload.score }}</b> <span>Punkte</span></p>
            <p>
              {{ payload.correctAnswers }} von {{ payload.totalAnswered }} richtig, beste Serie
              {{ payload.bestStreak }}
            </p>
            <p v-if="formattedDate" class="date">Gespielt am {{ formattedDate }}</p>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="broken">
      <h1 class="title">Dit Ergebnis is weg</h1>
      <p role="alert">
        Der Link ist unvollständig oder wurde verändert. Selbst spielen geht trotzdem.
      </p>
      <a class="c-button" data-variant="primary card" :href="GAME">Los jeht’s</a>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BonSharePayload } from "@utils/bonShare";

import BonCrumbs from "@components/games/BonCrumbs.vue";
import BerlinerBaer from "@components/kalle/BerlinerBaer.vue";
import { useContentTracking } from "@composables/useContentTracking";
import { decodeShareHash } from "@utils/bonShare";
import { formattedDate as formatDate } from "@utils/helpers";
import { useUrlSearchParams } from "@vueuse/core";
import { isOffensiveName, visibleName } from "payload-app/bon-names";
import { computed, ref } from "vue";

const GAME = "/games/berliner-oder-nicht";

const root = ref<HTMLElement | null>(null);
useContentTracking(root);

const params = useUrlSearchParams("history");
const payload = computed<BonSharePayload | null>(() => {
  const r = params.r;
  const hash = Array.isArray(r) ? r[0] : r;
  const decoded = hash ? decodeShareHash(hash) : null;
  // The link is anyone's to write: an offensive name shows as no name. The app strips format characters before a name is
  // stored, so one that still holds them is hand-made ("\u202EizaN" renders as "Nazi") and shows as no name too.
  const name = decoded?.playerName;
  return name && (visibleName(name) !== name || isOffensiveName(name))
    ? { ...decoded, playerName: undefined }
    : decoded;
});

const formattedDate = computed(() => formatDate(payload.value?.date) ?? "");
</script>

<style lang="scss">
@use "@styles/components/bon-share-view";
</style>
