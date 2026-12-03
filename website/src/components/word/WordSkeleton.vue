<template>
  <div class="c-word-skeleton sk-scope u-max-body-width" aria-busy="true" style="--_delay: 0ms">
    <!-- The text arrives after mounting: a live region is only announced when its text changes. -->
    <span class="u-sr-only" role="status">{{ status }}</span>
    <!-- The real v22 page shell, head and section rail with placeholders for the data (skeleton v1 SPEC §6). -->
    <article class="o-word-v18">
      <div class="toc">
        <div class="c-word-toc">
          <div class="inner">
            <nav aria-hidden="true">
              <div class="label"><p class="c-word-label">Auf dieser Seite</p></div>
              <ol class="list">
                <li v-for="t in TOC" :key="t">
                  <span class="link"><span class="mark" /><span>{{ t }}</span></span>
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      <div class="main">
        <header class="c-word-head" data-variant="images">
          <div class="inner">
            <p class="eyebrow"><SkText w="15ch" inline /></p>
            <div class="lemma">
              <h1 class="title">
                <dfn class="headword"
                  ><SkText w="4.6ch" inline />
                  <!-- At most one Morse per page (SPEC §3): it sits under the word. -->
                  <SkMorse class="sk-morse-under"
                /></dfn>
              </h1>
              <SkDot :size="44" />
            </div>
            <p class="meta"><SkText w="min(44ch, 100%)" inline /></p>
            <ol class="meanings">
              <li>
                <span class="short"><SkText w="12ch" inline /></span>
              </li>
              <li><SkText w="70%" inline /></li>
            </ol>
            <div class="oton"><SkLines :n="2" last="40%" /></div>
            <div class="images"><SkBox ratio="4 / 3" /></div>
          </div>
        </header>

        <section class="o-word-section">
          <header class="rail">
            <h2 class="title">Beispiele</h2>
            <button class="add" type="button" aria-disabled="true" tabindex="-1">
              <span class="plus" aria-hidden="true">+</span> Ergänzen
            </button>
          </header>
          <div class="body">
            <div v-for="n in 2" :key="n" class="entry">
              <SkLines :n="2" last="70%" /><SkText w="24ch" />
            </div>
          </div>
        </section>

        <div class="community">
          <p class="community-label">Aus der Community</p>
          <div class="surface sk-on-blue">
            <section class="o-word-section">
              <header class="rail">
                <h2 class="title">Sagste det noch?</h2>
                <span class="count"><SkText w="9ch" inline /></span>
              </header>
              <div class="body poll">
                <div v-for="w in POLL" :key="w" class="poll-row">
                  <SkText :w="w" /><span class="sk bar" /><SkNum :digits="2" />
                </div>
              </div>
            </section>
            <section class="o-word-section">
              <header class="rail">
                <h2 class="title">Jeschichten</h2>
                <span class="count"><SkText w="11ch" inline /></span>
              </header>
              <div class="body">
                <div v-for="n in 2" :key="n" class="entry">
                  <SkLines :n="3" last="44%" />
                  <div class="by"><SkDot :size="24" /><SkText w="14ch" inline /></div>
                </div>
              </div>
            </section>
          </div>
        </div>

        <section class="o-word-section">
          <header class="rail">
            <h2 class="title">Wissenswertes</h2>
            <button class="add" type="button" aria-disabled="true" tabindex="-1">
              <span class="plus" aria-hidden="true">+</span> Ergänzen
            </button>
          </header>
          <div class="body"><SkLines :n="3" last="60%" /><SkLines :n="2" last="35%" /></div>
        </section>

        <section class="o-word-section">
          <header class="rail">
            <h2 class="title">Verwandte Wörter</h2>
            <button class="add" type="button" aria-disabled="true" tabindex="-1">
              <span class="plus" aria-hidden="true">+</span> Ergänzen
            </button>
          </header>
          <div class="body net">
            <div v-for="n in 4" :key="n" class="node"><SkText w="8ch" /><SkText w="11ch" /></div>
          </div>
        </section>

        <section class="o-word-section">
          <header class="rail"><h2 class="title">Form und Klang</h2></header>
          <div class="body facts">
            <div v-for="w in FACTS" :key="w" class="fact"><SkText w="10ch" /><SkText :w="w" /></div>
          </div>
        </section>

        <section class="o-word-section">
          <header class="rail"><h2 class="title">In Zahlen</h2></header>
          <div class="body">
            <div class="cols">
              <span
                v-for="(h, i) in COLUMNS"
                :key="i"
                class="sk sk-col"
                :style="{ '--h': `${h}px` }"
              />
            </div>
            <div class="kv">
              <div v-for="n in 4" :key="n"><SkNum :digits="1" /><SkText w="9ch" /></div>
            </div>
          </div>
        </section>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
// Loading layer of the word page for client navigation (utils/wordLoading.ts). It reuses the real page shell, so the
// grid, rail and head match the word page (wortseite-v22) and nothing jumps at the swap. The layer waits for the
// delay itself (--_delay is 0 inline: the utilities layer would beat a component rule), so there is no SkScope timing here. The two object sheets are the ones WordPage.astro imports too.
import "@styles/objects/_word-section.scss";
import "@styles/objects/_word-v18.scss";
import SkBox from "@components/sk/SkBox.vue";
import SkDot from "@components/sk/SkDot.vue";
import SkLines from "@components/sk/SkLines.vue";
import SkMorse from "@components/sk/SkMorse.vue";
import SkNum from "@components/sk/SkNum.vue";
import SkText from "@components/sk/SkText.vue";
import { onMounted, ref } from "vue";

const status = ref("");
onMounted(() => {
  status.value = "Eintrag lädt …";
});

const TOC = [
  "Bedeutung",
  "Beispiele",
  "Sagste det noch?",
  "Jeschichten",
  "Wissenswertes",
  "Verwandte Wörter",
  "Form und Klang",
  "In Zahlen",
];
const POLL = ["7ch", "9ch", "6ch", "8ch", "7ch"];
const FACTS = ["9ch", "12ch", "20ch"];
const COLUMNS = [70, 44, 92, 60, 104, 52, 52, 86];
</script>

<style lang="scss">
@use "@styles/components/word-head";
@use "@styles/components/word-toc";
@use "@styles/components/word-skeleton";
</style>
