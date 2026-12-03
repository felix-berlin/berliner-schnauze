<template>
  <SkScope class="c-hit-skeleton" :busy="true" :delay="0" :min-visible="0" label="Treffer laden …">
    <template #skeleton>
      <div v-for="n in 3" :key="n" class="row">
        <SkDot :size="40" />
        <div class="text">
          <div class="word"><SkText :w="WORDS[n - 1]" /></div>
          <SkText :w="MEANINGS[n - 1]" />
        </div>
        <span class="rate"><span class="sk bar" /><SkNum :digits="2" /></span>
      </div>
    </template>
  </SkScope>
</template>

<script setup lang="ts">
import SkDot from "@components/sk/SkDot.vue";
import SkNum from "@components/sk/SkNum.vue";
import SkScope from "@components/sk/SkScope.vue";
import SkText from "@components/sk/SkText.vue";

// The parent decides when it shows (300 ms without an answer), so SkScope runs with delay 0 (JS timer and CSS fade-in).
// Different widths so the rows do not look stamped; invented, not real words.
const WORDS = ["7ch", "9ch", "6ch"];
const MEANINGS = ["30ch", "24ch", "34ch"];
</script>

<style lang="scss">
@use "@styles/components/hit-skeleton";
</style>
