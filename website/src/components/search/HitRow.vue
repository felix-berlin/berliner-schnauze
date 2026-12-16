<template>
  <a
    :id="id"
    :href="href"
    role="option"
    tabindex="-1"
    :aria-selected="active ? 'true' : 'false'"
    class="c-hit-row"
    @click="track"
  >
    <!-- The link is the option itself: an option has presentational children, so a link or button inside it is
         nested-interactive. tabindex -1: the combobox keeps the focus, Enter opens the active row (SPEC §12). -->
    <div class="inner">
      <p class="head">
        <span class="lemma">
          <span class="word"
            ><template v-for="(p, i) in highlightParts(word, q)" :key="i"
              ><mark v-if="p.mark">{{ p.text }}</mark
              ><template v-else>{{ p.text }}</template></template
            ></span
          >
          <span v-if="entry.article" class="article">, {{ entry.article }}</span>
        </span>
        <span v-if="pos" class="pos">{{ pos }}</span>
        <span v-if="wotd" class="badge" data-variant="wotd">
          <IconCalendar aria-hidden="true" />Wort des Tages
        </span>
        <span v-if="trending" class="badge" data-variant="trend">
          <IconTrend aria-hidden="true" />Gerade beliebt
        </span>
      </p>

      <p v-if="meanings.length" class="meanings" data-meanings>
        <template v-for="(meaning, i) in shownMeanings" :key="i">
          <template v-if="i > 0">
            <span class="dot" aria-hidden="true" />
            <span class="u-sr-only">; </span>
          </template>
          <template v-for="(p, j) in highlightParts(meaning, q)" :key="j"
            ><mark v-if="p.mark">{{ p.text }}</mark
            ><template v-else>{{ p.text }}</template></template
          >
        </template>
        <span v-if="meanings.length > MEANINGS_SHOWN" class="more"
          >+{{ meanings.length - MEANINGS_SHOWN }}</span
        >
      </p>

      <p v-if="via" class="via">{{ via.label }} <b>{{ via.word }}</b></p>

      <div class="side">
        <span v-if="share" class="usage" title="Anteil „Sag ick selbst“ in der Umfrage">
          jesagt
          <span class="bar" aria-hidden="true"><i :style="{ inlineSize: `${percent}%` }" /></span>
          <b>{{ percent }} %</b>
        </span>
        <span v-else class="few">zu wenig Stimmen</span>
        <!-- Pointer shortcut only (a span, not a button: no interactive content inside an option); the word page
             keeps the accessible player. TODO(suche): APG combobox with grid popup would make play keyboard-reachable. -->
        <span
          v-if="entry.audio"
          class="play"
          data-play="audio"
          aria-hidden="true"
          @click.prevent.stop="toggleVoice(voiceKey, entry.audio, undefined, entry.slug)"
        >
          <IconSquare v-if="playing" aria-hidden="true" />
          <IconPlay v-else aria-hidden="true" />
        </span>
        <span v-else class="play" data-play="empty" aria-hidden="true" />
      </div>
    </div>
  </a>
</template>

<script setup lang="ts">
import type { SearchState } from "@lib/search/state";
import type { RankedHit } from "@lib/search/types";

import { isVoicePlaying, newVoiceKey, toggleVoice } from "@composables/useVoicePlayer.ts";
import { foundVia } from "@lib/alternatives.ts";
import { highlightParts } from "@lib/search/highlight";
import { usageFor } from "@lib/search/usage";
import { trackEvent } from "@utils/analytics";
import { computed, defineAsyncComponent } from "vue";

/** SPEC §6.1: the top 10 of the trend list get the badge. */
const TREND_BADGE_MAX = 10;
/** v23 SPEC B: at most 3 meanings in a hit, the rest as "+n". */
const MEANINGS_SHOWN = 3;

const props = withDefaults(
  defineProps<{
    hit: RankedHit;
    q: string;
    active: boolean;
    wotd: boolean;
    trendRank?: number;
    id: string;
    /** Bezirk / Altersgruppe of the Gebrauch filter: the share shown is the one of that group. */
    scope?: Pick<SearchState, "area" | "age">;
    /** 1-based rank in its list, for the click event. */
    position?: number;
    /** A hit of the AI search: its click is counted apart. */
    ai?: boolean;
  }>(),
  { ai: false, position: undefined, scope: () => ({}), trendRank: undefined },
);

const IconCalendar = defineAsyncComponent(() => import("virtual:icons/lucide/calendar"));
const IconTrend = defineAsyncComponent(() => import("virtual:icons/lucide/trending-up"));
const IconPlay = defineAsyncComponent(() => import("virtual:icons/lucide/play"));
const IconSquare = defineAsyncComponent(() => import("virtual:icons/lucide/square"));

const entry = computed(() => props.hit.entry);
const word = computed(() => entry.value.wordProperties.berlinerisch);
const meanings = computed(() => entry.value.wordProperties.translations);
const shownMeanings = computed(() => meanings.value.slice(0, MEANINGS_SHOWN));
const via = computed(() => foundVia(entry.value, props.q));
const pos = computed(() => entry.value.berlinerischWordTypes[0]);
const href = computed(() => `/wort/${entry.value.slug}`);
const trending = computed(
  () => props.trendRank !== undefined && props.trendRank <= TREND_BADGE_MAX,
);
const share = computed(() => usageFor(entry.value.usage, props.scope));
const percent = computed(() => Math.round((share.value?.say ?? 0) * 100));

const track = (): void =>
  trackEvent(
    "Search",
    props.ai ? "AI result clicked" : "Result clicked",
    entry.value.slug,
    props.position,
  );

const voiceKey = newVoiceKey();
const playing = computed(() => isVoicePlaying(voiceKey));
</script>

<style lang="scss">
@use "@styles/components/hit-row";
</style>
