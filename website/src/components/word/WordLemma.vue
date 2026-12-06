<template>
  <div class="lemma" :data-size="layout.size">
    <h1 class="title" lang="de">
      <dfn class="headword"
        >{{ headword
        }}<MorseUnderline
          :word="layout.idiom ? layout.idiom.head : word"
          :playing="playing"
          :progress="progress" /></dfn
      ><span v-if="article" class="article">, {{ article }}</span
      ><span v-if="layout.idiom" class="rest">{{ layout.idiom.rest }}</span>
    </h1>
    <WordSeal
      :word="word"
      :audio-url="audioUrl"
      @play="((playing = true), (progress = undefined))"
      @progress="progress = $event"
      @end="playing = false"
    />
  </div>
</template>

<script setup lang="ts">
import type { WordIdentity } from "@lib/wordToc.ts";

// Headword h1 with its Morse underline plus the play button (wortseite-v22 SPEC §4.1, §13): one island, so the
// underline follows the pronunciation. Styled by the parent c-word-head (.lemma, .title, .headword, .article).
import MorseUnderline from "@components/MorseUnderline.vue";
import WordSeal from "@components/WordSeal.vue";
import { lemmaLayout, softHyphenate } from "@lib/lemmaSize.ts";
import { computed, ref } from "vue";

// v23 SPEC §C: the size step and the phrase split come from lemmaLayout; the soft hyphens from the stored
// decomposition, with `hyphens: auto` (lang="de") and `overflow-wrap` behind them in the CSS.
const props = defineProps<WordIdentity & { decomposition?: string[] | null }>();
const layout = computed(() => lemmaLayout(props.word));
const headword = computed(() =>
  layout.value.idiom ? layout.value.idiom.head : softHyphenate(props.word, props.decomposition),
);

const playing = ref(false);
// undefined: the duration is unknown, the underline keeps looping instead of freezing on the first symbol.
const progress = ref<number | undefined>();
</script>
