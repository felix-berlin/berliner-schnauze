<template>
  <div class="lemma">
    <h1 class="title">
      <dfn class="headword"
        >{{ word }}<MorseUnderline :word="word" :playing="playing" :progress="progress" /></dfn
      ><span v-if="article" class="article">, {{ article }}</span>
    </h1>
    <WordSeal
      :word="word"
      :audio-url="audioUrl"
      @play="((playing = true), (progress = 0))"
      @progress="progress = $event"
      @end="playing = false"
    />
  </div>
</template>

<script setup lang="ts">
// Headword h1 with its Morse underline plus the play button (wortseite-v22 SPEC §4.1, §13): one island, so the
// underline follows the pronunciation. Styled by the parent c-word-head (.lemma, .title, .headword, .article).
import MorseUnderline from "@components/MorseUnderline.vue";
import WordSeal from "@components/WordSeal.vue";
import { ref } from "vue";

defineProps<{ word: string; article?: string; audioUrl?: string }>();

const playing = ref(false);
const progress = ref(0);
</script>
