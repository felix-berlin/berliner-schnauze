<template>
  <div class="c-word-skeleton sk-scope" aria-busy="true">
    <span class="u-sr-only" role="status">Eintrag lädt …</span>
    <aside class="toc">
      <p class="label">Auf dieser Seite</p>
      <ul>
        <li v-for="t in TOC" :key="t">{{ t }}</li>
      </ul>
    </aside>
    <div class="main">
      <!-- Head: eyebrow, word with Morse and play, grammar line, two meanings (real numbers), O-Ton, picture 4:3 -->
      <article class="hero">
        <div class="lead">
          <p><SkText w="15ch" /></p>
          <div class="lemma">
            <h1>
              <span class="word"><SkText w="4.6ch" /><SkMorse /></span>
            </h1>
            <SkDot :size="44" />
          </div>
          <p><SkText w="min(44ch,100%)" /></p>
          <ol class="meanings">
            <li>
              <b>1</b>
              <div><SkText w="8ch" /><SkLines :n="1" last="58%" /></div>
            </li>
            <li>
              <b>2</b>
              <div><SkText w="70%" /></div>
            </li>
          </ol>
          <SkLines :n="2" last="40%" />
        </div>
        <figure>
          <SkBox ratio="4 / 3" />
          <figcaption><SkText w="22ch" /></figcaption>
        </figure>
      </article>

      <section class="card">
        <div class="head">
          <h2>Beispiele</h2>
          <button class="add" type="button" aria-disabled="true" tabindex="-1">
            <span aria-hidden="true">+</span> Ergänzen
          </button>
        </div>
        <ul class="examples">
          <li v-for="n in 2" :key="n"><SkLines :n="2" last="70%" /><SkText w="24ch" /></li>
        </ul>
      </section>

      <section class="card">
        <div class="head">
          <h2>Sagste det noch?</h2>
          <SkText w="9ch" inline />
        </div>
        <div class="poll">
          <div v-for="w in POLL" :key="w" class="poll-row">
            <SkText :w="w" /><span class="sk bar" /><SkNum :digits="2" />
          </div>
        </div>
      </section>

      <section class="card">
        <div class="head">
          <h2>Jeschichten</h2>
          <SkText w="11ch" inline />
          <button class="add" type="button" aria-disabled="true" tabindex="-1">
            <span aria-hidden="true">+</span> Ergänzen
          </button>
        </div>
        <div v-for="n in 2" :key="n" class="story">
          <SkLines :n="3" last="44%" />
          <div class="meta"><SkDot :size="24" /><SkText w="14ch" inline /></div>
        </div>
      </section>

      <section class="card">
        <div class="head">
          <h2>Wissenswertes</h2>
          <button class="add" type="button" aria-disabled="true" tabindex="-1">
            <span aria-hidden="true">+</span> Ergänzen
          </button>
        </div>
        <div class="body">
          <SkLines :n="3" last="60%" />
          <div class="gap" />
          <SkLines :n="2" last="35%" />
        </div>
      </section>

      <section class="card">
        <div class="head">
          <h2>Verwandte Wörter</h2>
          <button class="add" type="button" aria-disabled="true" tabindex="-1">
            <span aria-hidden="true">+</span> Ergänzen
          </button>
        </div>
        <div class="net">
          <div v-for="n in 4" :key="n" class="node"><SkText w="8ch" /><SkText w="11ch" /></div>
        </div>
      </section>

      <section class="card">
        <div class="head"><h2>Form und Klang</h2></div>
        <div class="facts">
          <div v-for="w in FACTS" :key="w" class="fact"><SkText w="10ch" /><SkText :w="w" /></div>
        </div>
      </section>

      <section class="card">
        <div class="head"><h2>In Zahlen</h2></div>
        <div class="cols">
          <span v-for="(h, i) in COLUMNS" :key="i" class="sk sk-col" :style="{ '--h': `${h}px` }" />
        </div>
        <div class="kv">
          <div v-for="n in 4" :key="n">
            <span class="big"><SkNum :digits="1" /></span><SkText w="9ch" />
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import SkBox from "@components/sk/SkBox.vue";
import SkDot from "@components/sk/SkDot.vue";
import SkLines from "@components/sk/SkLines.vue";
import SkMorse from "@components/sk/SkMorse.vue";
import SkNum from "@components/sk/SkNum.vue";
import SkText from "@components/sk/SkText.vue";

// Loading layer of the word page for client navigation (utils/wordLoading.ts). The headings are real, only the data
// is a placeholder (skeleton v1 SPEC §6); the layer waits for the delay itself, so there is no SkScope timing here.
const TOC = [
  "Bedeutung",
  "Beispiele",
  "Sagste det noch?",
  "Jeschichten",
  "Wissenswertes",
  "Verwandte Wörter",
  "Analyse",
];
const POLL = ["7ch", "9ch", "6ch", "8ch", "7ch"];
const FACTS = ["9ch", "12ch", "20ch"];
const COLUMNS = [70, 44, 92, 60, 104, 52, 52, 86];
</script>

<style lang="scss">
@use "@styles/components/word-skeleton";
</style>
