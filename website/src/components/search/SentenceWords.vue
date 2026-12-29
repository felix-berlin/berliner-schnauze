<template>
  <section class="c-sentence-words" aria-labelledby="wort-fuer-wort">
    <h2 id="wort-fuer-wort">Wort für Wort</h2>
    <p class="lead">Den janzen Satz kenn ick nich, aber diese Wörter daraus:</p>
    <dl>
      <div v-for="{ hits, term } in known" :key="term" class="row">
        <dt>{{ term }}</dt>
        <dd v-for="{ slug, wordProperties } in hits" :key="slug">
          <a :href="`/wort/${slug}`" @click="trackEvent('Search', 'Word by word', slug)">
            <b>{{ wordProperties.berlinerisch }}</b>
            <span v-if="wordProperties.translations.length" class="meaning">
              {{ wordProperties.translations.slice(0, MEANINGS_SHOWN).join(", ") }}
            </span>
          </a>
        </dd>
      </div>
    </dl>
    <p v-if="unknown.length" class="unknown">Nich jefunden: {{ unknown.join(", ") }}</p>
  </section>
</template>

<script setup lang="ts">
import type { SentenceWord } from "@lib/search/wordByWord";

import { trackEvent } from "@utils/analytics";
import { computed } from "vue";

/** A sentence without a hit of its own, looked up word by word (docs/design/suche-v1/SPEC.md §10.1). */
const props = defineProps<{ words: SentenceWord[] }>();

const MEANINGS_SHOWN = 2;

const known = computed(() => props.words.filter(({ hits }) => hits.length));
const unknown = computed(() =>
  props.words.filter(({ hits }) => !hits.length).map(({ term }) => term),
);
</script>

<style lang="scss">
@use "@styles/components/sentence-words";
</style>
