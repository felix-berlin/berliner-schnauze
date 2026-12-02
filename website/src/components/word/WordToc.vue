<template>
  <div class="c-word-toc">
    <div class="inner">
      <!-- Wort-Ausweis (SPEC §9.1): only once the head has scrolled out of view. -->
      <div v-if="badge && headGone" class="badge" data-testid="word-badge">
        <div class="name-row">
          <a class="name" href="#bedeutung"
            >{{ badge.word
            }}<span v-if="badge.article" class="article">, {{ badge.article }}</span></a
          >
          <span class="seal"><WordSeal :word="badge.word" :audio-url="badge.audioUrl" /></span>
        </div>
        <span class="morse" aria-hidden="true">
          <i v-for="(s, i) in symbols" :key="i" :data-sym="s.sym" />
        </span>
        <p v-if="badge.pos || badge.said !== undefined" class="meta">
          <span class="c-word-label">{{ badge.pos }}</span>
          <span v-if="badge.said !== undefined" class="said">
            <span class="bar" aria-hidden="true"
              ><i :style="{ inlineSize: `${badge.said}%` }"
            /></span>
            jesagt {{ badge.said }}&nbsp;%
          </span>
        </p>
      </div>

      <nav aria-label="Auf dieser Seite">
        <div class="label" aria-hidden="true"><p class="c-word-label">Auf dieser Seite</p></div>
        <ol class="list">
          <li v-for="(item, i) in items" :key="item.id">
            <a
              class="link"
              :href="`#${item.id}`"
              :aria-current="item.id === current ? 'true' : undefined"
              :data-state="i < currentIndex ? 'done' : undefined"
            >
              <span class="mark" aria-hidden="true" />
              <span>{{ item.label }}</span>
              <span v-if="item.count" class="count">{{ item.count }}</span>
              <span v-else-if="item.missing" class="missing">fehlt</span>
            </a>
          </li>
        </ol>
      </nav>

      <div v-if="gaps.length" class="gaps">
        <p class="c-word-label">Hier fehlt noch wat</p>
        <ul class="gap-list">
          <li v-for="gap in gaps" :key="gap.title">
            <a
              v-if="gap.contribute"
              class="gap"
              :href="`#${gap.id}`"
              :data-contribute="gap.contribute"
              data-toc
              aria-expanded="false"
            >
              <span class="plus" aria-hidden="true">+</span>
              <span
                ><b class="gap-title">{{ gap.title }}</b
                ><small v-if="gap.text" class="gap-text">{{ gap.text }}</small></span
              >
            </a>
            <button v-else class="gap" aria-disabled="true" type="button">
              <span class="plus" aria-hidden="true">+</span>
              <span
                ><b class="gap-title">{{ gap.title }}</b
                ><small v-if="gap.text" class="gap-text">{{ gap.text }}</small></span
              >
            </button>
          </li>
        </ul>
      </div>

      <div class="tools">
        <button class="tool" data-word-action="share" type="button">
          <Share2 aria-hidden="true" height="16" width="16" />
          <span class="tool-text">Teilen</span><span class="tool-done">Link kopiert</span>
        </button>
        <button class="tool" data-word-action="cite" type="button">
          <Quote aria-hidden="true" height="16" width="16" />
          <span class="tool-text">Zitieren</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Sidebar "Spickzettel" of the word page (wortseite-v22 SPEC §9) on the desktop, the tab bar on the tablet (§10, the
// container query of _word-toc.scss shows only the nav there). Teilen and Zitieren run in WordActions ([data-word-action]),
// the gap entries open their form through contributeTriggers ([data-contribute]).
import type { GapItem, TocItem } from "@lib/wordToc.ts";

import WordSeal from "@components/WordSeal.vue";
import { morse } from "@lib/morse.ts";
import { initScrollSpy } from "@utils/scrollSpy";
import { useIntersectionObserver } from "@vueuse/core";
import Quote from "virtual:icons/lucide/quote";
import Share2 from "virtual:icons/lucide/share-2";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";

const props = withDefaults(
  defineProps<{
    items: TocItem[];
    gaps?: GapItem[];
    /** Wort-Ausweis: `said` is the "Sag ick selbst" share of the poll, only with votes. */
    badge?: { word: string; article?: string; audioUrl?: string; pos?: string; said?: number };
  }>(),
  { badge: undefined, gaps: () => [] },
);

const current = ref(props.items[0]?.id);
const currentIndex = computed(() => props.items.findIndex((i) => i.id === current.value));
const symbols = computed(() => (props.badge ? morse(props.badge.word).symbols : []));

// The head (#bedeutung) is gone once it has left the viewport upwards; below it (a jump back) it counts as visible.
const head = shallowRef<HTMLElement | null>(null);
const headGone = ref(false);
useIntersectionObserver(head, ([entry]) => {
  if (entry) headGone.value = !entry.isIntersecting && entry.boundingClientRect.top < 0;
});

// Tablet bar: keep the active tab in view. block "nearest" so the page itself never scrolls.
watch(current, async () => {
  await nextTick();
  document
    .querySelector<HTMLElement>(".c-word-toc nav [aria-current='true']")
    ?.scrollIntoView({ block: "nearest", inline: "nearest" });
});

let stopSpy: () => void = () => {};

onMounted(() => {
  head.value = document.getElementById("bedeutung");
  stopSpy = initScrollSpy({
    getSectionId: (link) => link.getAttribute("href")?.slice(1),
    linkSelector: "a",
    navSelector: ".c-word-toc nav",
    onActivate: (link) => {
      current.value = link.getAttribute("href")?.slice(1) ?? current.value;
    },
    // A band from 20% below the top down to 30% from the bottom: the section being read.
    rootMargin: "-20% 0px -70% 0px",
  });
});

onBeforeUnmount(() => stopSpy());
</script>

<style lang="scss">
@use "@styles/components/word-toc";
</style>
