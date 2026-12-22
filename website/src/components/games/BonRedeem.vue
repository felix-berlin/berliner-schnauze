<template>
  <div class="c-bon-redeem">
    <p>Schon auf einem anderen Gerät gespielt?</p>
    <BonPlayerCode v-if="open" mode="redeem" @close="open = false" @play="play" />
    <button v-else class="c-textlink" type="button" @click="open = true">
      Spielercode einlösen
    </button>
  </div>
</template>

<script setup lang="ts">
import BonPlayerCode from "@components/games/BonPlayerCode.vue";
import { ref } from "vue";

/** „Spielercode einlösen“, opening in place (start page and empty leaderboard). */
const emit = defineEmits<{ redeemed: [] }>();
const open = ref(false);
function play() {
  emit("redeemed");
  location.assign("/games/berliner-oder-nicht#los");
}
</script>

<style lang="scss">
@use "@styles/components/bon-redeem";
</style>
