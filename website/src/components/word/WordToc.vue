<template>
  <div ref="root" class="c-word-toc">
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
        <span v-if="symbols.length" class="morse" aria-hidden="true">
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
          </li>
        </ul>
      </div>

      <div class="tools">
        <button :aria-disabled="!ready" class="tool" data-word-action="share" type="button">
          <Share2 aria-hidden="true" height="16" width="16" />
          <span class="tool-text">Teilen</span><span class="tool-done">Link kopiert</span
          ><span class="tool-failed">Ditt hat nich jeklappt.</span>
        </button>
        <button :aria-disabled="!ready" class="tool" data-word-action="cite" type="button">
          <Quote aria-hidden="true" height="16" width="16" />
          <span class="tool-text">Zitieren</span>
        </button>
        <!-- Opens the menu of WordActions (copy, learn more, report): an invoker of its popover, which anchors to this button. -->
        <button
          :aria-controls="menuId"
          :aria-disabled="!ready"
          :popovertarget="menuId"
          :style="{ anchorName: menuAnchor }"
          aria-expanded="false"
          aria-haspopup="menu"
          class="tool"
          data-word-action="menu"
          type="button"
        >
          <EllipsisVertical aria-hidden="true" height="16" width="16" />
          <span class="tool-text">Mehr</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Sidebar "Spickzettel" of the word page (wortseite-v22 SPEC §9) on the desktop, the tab bar on the tablet (§10, the
// container query of _word-toc.scss shows only the nav there). Teilen, Zitieren and "Mehr" (the menu) run in
// WordActions ([data-word-action]) and stay aria-disabled until it has mounted; the gap entries open their form
// through contributeTriggers ([data-contribute]).
import type { GapItem, TocItem, WordIdentity } from "@lib/wordToc.ts";

import WordSeal from "@components/WordSeal.vue";
import { morse } from "@lib/morse.ts";
import { WORD_ACTIONS_READY } from "@lib/wordActionsReady.ts";
import { HEADER_TOGGLE_EVENT } from "@utils/headerScroll";
import { initScrollSpy } from "@utils/scrollSpy";
import { useEventListener, useIntersectionObserver } from "@vueuse/core";
import EllipsisVertical from "virtual:icons/lucide/ellipsis-vertical";
import Quote from "virtual:icons/lucide/quote";
import Share2 from "virtual:icons/lucide/share-2";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";

const props = withDefaults(
  defineProps<{
    items: TocItem[];
    gaps?: GapItem[];
    /** Wort-Ausweis: `said` is the "Sag ick selbst" share of the poll in percent (0..100), only with votes. */
    badge?: WordIdentity & { pos?: string; said?: number };
    /** Slug of the word: names the menu popover of WordActions (`dropdown-word-actions-<slug>`). */
    slug: string;
  }>(),
  { badge: undefined, gaps: () => [] },
);

const menuId = `dropdown-word-actions-${props.slug}`;
const menuAnchor = `--word-toc-${props.slug}`;
const current = ref<string | undefined>(props.items[0]?.id);

// No silent dead clicks: the buttons run in WordActions, a separate island that may hydrate later.
const ready = ref(false);
useEventListener(globalThis.document, WORD_ACTIONS_READY, () => (ready.value = true));
const currentIndex = computed(() => props.items.findIndex((i) => i.id === current.value));
const symbols = computed(() => (props.badge ? morse(props.badge.word).symbols : []));

// The head (#bedeutung) is gone once it has left the viewport upwards; below it (a jump back) it counts as visible.
const root = shallowRef<HTMLElement | null>(null);
const head = shallowRef<HTMLElement | null>(null);
const headGone = ref(false);
useIntersectionObserver(head, ([entry]) => {
  if (entry) headGone.value = !entry.isIntersecting && entry.boundingClientRect.top < 0;
});

// Keep the sticky desktop sidebar's max-block-size matched to its real top offset: below the header while it
// shows, higher up once it is hidden.
// The rail and its sticky offset are read once and again when it moves (resize, header): a scroll only needs the one rect read.
let toc: HTMLElement | null = null;
let stickyTop = 16;
let lastTocTop = "";
const syncTocTop = (): void => {
  if (!toc) return;
  const rect = toc.getBoundingClientRect();
  if (rect.height === 0) return;
  const next = `${Math.max(stickyTop, Math.ceil(rect.top))}px`;
  if (next === lastTocTop) return;
  lastTocTop = next;
  toc.style.setProperty("--word-toc-top", next);
};
const measureTocTop = (): void => {
  if (toc) stickyTop = Number.parseFloat(getComputedStyle(toc).insetBlockStart) || 16;
  syncTocTop();
};
useEventListener(globalThis.window, "scroll", syncTocTop, { passive: true });
useEventListener(globalThis.window, "resize", measureTocTop, { passive: true });
// Measure again when the header hides or shows: at once (reduced motion), and on transitionend, once the rail
// has moved.
useEventListener(globalThis.window, HEADER_TOGGLE_EVENT, measureTocTop);
useEventListener(
  () => root.value?.closest<HTMLElement>(".o-word-v18 > .toc"),
  "transitionend",
  (event: Event) => {
    if (event.target === event.currentTarget) measureTocTop(); // not the ones bubbling up from inside
  },
);

// Tablet bar: keep the active tab in view. block "nearest" so the page itself never scrolls.
watch(current, async () => {
  await nextTick();
  document
    .querySelector<HTMLElement>(".c-word-toc nav [aria-current='true']")
    ?.scrollIntoView({ block: "nearest", inline: "nearest" });
});

let stopSpy: () => void = () => {};

onMounted(() => {
  toc = root.value?.closest<HTMLElement>(".o-word-v18 > .toc") ?? null;
  measureTocTop();
  ready.value = document.querySelector(".c-word-actions") !== null;
  head.value = document.getElementById("bedeutung");
  if (import.meta.env.DEV) {
    if (!head.value) console.warn("[WordToc] #bedeutung is missing: the Wort-Ausweis never shows");
    if (props.items.length && !props.items.some((i) => document.getElementById(i.id)))
      console.warn("[WordToc] none of the sections exists: the scroll spy has nothing to follow");
  }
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
