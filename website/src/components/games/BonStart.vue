<template>
  <div class="c-bon-start">
    <div class="inner">
      <!-- A code from a shared link opens above everything else (SPEC J); it is never redeemed by itself. -->
      <div v-if="linkRedeem" class="redeem">
        <BonPlayerCode mode="redeem" @play="emit('start')" @close="emit('closeRedeem')" />
      </div>

      <div class="text">
        <h1 class="title">Berliner oder nich?</h1>
        <p class="lead">
          Echtes Berlinerisch, frei erfunden oder doch nur Hochdeutsch? Du liest ein Wort und
          entscheidest. Drei Fehler, dann ist Schluss.
        </p>

        <div v-if="offline" class="c-state" data-variant="offline" role="status">
          <WifiOffIcon width="18" height="18" aria-hidden="true" />
          <span class="body">
            <b>Du bist gerade offline</b>
            <span>Die Karten kommen vom Server. Sobald du wieder Netz hast, geht’s los.</span>
          </span>
        </div>

        <div class="cta">
          <span class="go">
            <button
              class="c-button"
              data-variant="primary card"
              type="button"
              :aria-disabled="offline ? 'true' : undefined"
              @click="emit('start')"
            >
              Los jeht’s
            </button>
          </span>
          <span v-if="highScore > 0" class="record">
            Dein Rekord: <b>{{ highScore }}</b> Punkte
          </span>
        </div>
      </div>

      <div v-if="probe" class="probe">
        <BonProbe :card="probe" :offline="offline" @start="emit('start')" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BonCard } from "payload-app/home-stats-load";

import BonPlayerCode from "@components/games/BonPlayerCode.vue";
import BonProbe from "@components/games/BonProbe.vue";
import WifiOffIcon from "virtual:icons/lucide/wifi-off";

defineProps<{
  highScore: number;
  offline: boolean;
  linkRedeem: boolean;
  probe?: BonCard | null;
}>();
const emit = defineEmits<{ start: []; closeRedeem: [] }>();
</script>

<style lang="scss">
@use "@styles/components/bon-start";
</style>
