<template>
  <div class="c-berliner-oder-nicht">
    <div class="inner">
      <!-- Hidden, not removed: the server-rendered trail comes in as a slot. -->
      <div class="crumbs" data-slot :hidden="view !== 'intro' && view !== 'over'">
        <slot name="crumbs" />
      </div>

      <BonStart
        v-if="view === 'intro'"
        :high-score="mounted ? stats.highScore : 0"
        :offline="!isOnline"
        :link-redeem="linkRedeem"
        :probe="probe"
        @start="startGame"
        @close-redeem="linkRedeem = false"
      />

      <div v-else-if="view !== 'over'" class="game">
        <h1 class="u-sr-only">Berliner oder nich? Spiel läuft</h1>
        <BonHUD :lives="lives" :score="score" :streak="streak" />
        <BonCard
          :state="cardState"
          :word="card?.word ?? ''"
          :number="history.length + (view === 'feedback' ? 0 : 1)"
          :show-swipe-hint="history.length === 0 && !stats.hasSeenIntro"
          :locked="locked"
          :chosen="last ? last.correct === last.isReal : undefined"
          :answered="history.length > 0"
          :last-life="lives === 0"
          :error="error"
          @answer="onAnswer"
          v-model:asking="asking"
          @end="onEnd"
          @retry="retry"
        >
          <BonFeedback
            v-if="view === 'feedback' && last"
            :key="history.length"
            :last="last"
            :game-over="lives === 0"
            :lives="lives"
            :hold="asking"
            @next="advance"
          />
        </BonCard>
      </div>

      <BonResult
        v-else
        :result="result"
        :history="history"
        :score="score"
        :best-streak="bestStreak"
        :previous-high-score="previousHighScore"
        :player-name="stats.playerName"
        :tag="tag"
        :ended-early="endedEarly"
        :finish-error="finishError"
        @restart="start"
        @retry-finish="retryFinish"
      />

      <!-- Server rendered sections of the start; hidden (not just covered) while playing (SPEC L1). -->
      <div :hidden="view !== 'intro'" data-slot>
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BonCard as TrialCard } from "payload-app/home-stats-load";

import BonCard from "@components/games/BonCard.vue";
import BonFeedback from "@components/games/BonFeedback.vue";
import BonHUD from "@components/games/BonHUD.vue";
import BonResult from "@components/games/BonResult.vue";
import BonStart from "@components/games/BonStart.vue";
import { CARD_LOCK_MS, FEEDBACK_LOCK_MS, useBon } from "@composables/useBon";
import { useStore } from "@nanostores/vue";
import { hasRedeemCode } from "@services/bonPlayerApi.ts";
import { $bonStats } from "@stores/bonStats";
import { vt } from "@utils/viewTransition";
import { useEventListener, useOnline, useTimeoutFn, useVibrate } from "@vueuse/core";
import { computed, onMounted, ref, watch } from "vue";

defineProps<{ probe?: TrialCard | null }>();

const {
  abort,
  advance,
  answer,
  bestStreak,
  card,
  end,
  endedEarly,
  error,
  finishError,
  finishing,
  history,
  last,
  lives,
  phase,
  previousHighScore,
  result,
  retry,
  retryFinish,
  score,
  start,
  streak,
  tag,
} = useBon();

const stats = useStore($bonStats);
const isOnline = useOnline();
const { vibrate } = useVibrate();

// The server knows neither the stored stats nor the link code: both show only after mounting.
const mounted = ref(false);
const linkRedeem = ref(false);

function startGame() {
  if (!isOnline.value) return;
  linkRedeem.value = false;
  void start();
}

// „Herausforderung annehmen“ and „Weiterspielen“ start at once (SPEC L3); the anchor goes.
function startFromHash() {
  if (location.hash !== "#los") return;
  window.history.replaceState(window.history.state, "", location.pathname + location.search);
  startGame();
}

// Spec §7 input lock, as long as the animation (§13): answers stay closed from the first answer
// until the next card has risen; "next" stays closed while the feedback flies out and flips in.
const locked = ref(false);
const nextLocked = ref(false);
const { start: unlockAnswers } = useTimeoutFn(() => (locked.value = false), CARD_LOCK_MS, {
  immediate: false,
});
const { start: unlockNext } = useTimeoutFn(() => (nextLocked.value = false), FEEDBACK_LOCK_MS, {
  immediate: false,
});
// While „Aufhören?“ is open nothing answers and the time stands.
const asking = ref(false);

// What the screen shows. It follows `phase`, but intro and the game stay up while the first
// cards or the result load, so "Los jeht's" and the HUD score can morph (Spec §13).
const view = ref(phase.value);
watch(
  phase,
  (p) => {
    const was = view.value;
    if (
      p === "loading" &&
      (was === "intro" || (finishing.value && ["play", "feedback"].includes(was)))
    )
      return;
    if (p === "over" || p === "intro") asking.value = false;
    const dir =
      p === "over"
        ? "over"
        : p === "play" && was === "intro"
          ? "start"
          : p === "play" && was === "feedback"
            ? "next"
            : undefined;
    if (dir) vt(() => (view.value = p), dir);
    else view.value = p;
  },
  { flush: "sync" },
);

const cardState = computed(() => {
  if (view.value === "feedback") return "feedback";
  if (view.value === "loading") return "loading";
  if (view.value === "error") return "error";
  return "question";
});

function onAnswer(guessedReal: boolean) {
  if (locked.value || asking.value) return;
  locked.value = true;
  if (!stats.value.hasSeenIntro) $bonStats.setKey("hasSeenIntro", true);
  void answer(guessedReal);
}

// Keys only: BonFeedback drops early taps itself, without latching its own timer.
function onNext() {
  if (!nextLocked.value) void advance();
}

// Nothing answered: straight back to the start. Otherwise the server gets no unfinished run either.
function onEnd() {
  asking.value = false;
  if (history.value.length === 0) abort();
  else void end();
}

watch(
  phase,
  (p) => {
    if (p === "play") unlockAnswers();
    else if (p === "feedback") {
      nextLocked.value = true;
      unlockNext();
    }
  },
  { immediate: true },
);

watch(last, (entry) => {
  if (entry) vibrate(entry.correct ? [50] : [80, 60, 80]);
});

onMounted(() => {
  mounted.value = true;
  // Peeked, not taken: BonPlayerCode inside the start reads the code itself.
  linkRedeem.value = hasRedeemCode();

  // Registered with VueUse: removed on unmount, so keys only work while the game is mounted.
  useEventListener(document, "keydown", (e: KeyboardEvent) => {
    const inFeedback = phase.value === "feedback";
    if (asking.value || !(inFeedback || (phase.value === "play" && card.value))) return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const el = e.target as HTMLElement | null;
    if (el?.closest("input, textarea, select, [contenteditable]")) return;
    if (inFeedback) {
      // Links and the end link keep their own Enter/Space.
      const own = ["Enter", " "].includes(e.key) && el?.closest("a, .c-textlink");
      if (!own && ["ArrowLeft", "ArrowRight", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        onNext();
      }
    } else if (e.key === "ArrowLeft") onAnswer(false);
    else if (e.key === "ArrowRight") onAnswer(true);
  });

  // „Los jeht’s“ after a redeemed code sets the anchor on this very page, without a reload.
  useEventListener(window, "hashchange", startFromHash);
  startFromHash();
});
</script>

<style lang="scss">
@use "@styles/components/berliner-oder-nicht";
@use "@styles/objects/bon-game-motion";
</style>
