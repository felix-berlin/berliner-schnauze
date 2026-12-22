<template>
  <div class="c-bon-feedback">
    <div class="ghost" :data-dir="guessedReal ? 'right' : 'left'" aria-hidden="true">
      {{ last.word }}
    </div>
    <section
      class="card"
      :data-state="last.correct ? 'right' : 'wrong'"
      tabindex="-1"
      @click="go(true)"
      @pointerenter="onEnter"
      @pointerleave="onLeave"
      @pointerdown="onDown"
      @pointerup="onUp"
      @pointercancel="resume"
      @focusin="onFocus"
      @focusout="onBlur"
    >
      <p class="u-sr-only" role="status">{{ summary }}</p>

      <div class="body" aria-hidden="true">
        <span class="head">
          <component :is="last.correct ? RightIcon : WrongIcon" class="icon" />
          <b>{{ title }}</b>
        </span>
        <p class="word">{{ last.word }}</p>
        <p v-if="fact" class="fact">{{ fact }}</p>
        <p class="delta">{{ delta }}</p>
      </div>
      <a
        v-if="!last.correct && last.isReal && last.slug"
        class="c-textlink"
        data-variant="strong"
        :href="routeToWord(last.slug)"
        target="_blank"
        rel="noopener"
        @click.stop
      >
        Mehr zu {{ last.word }}
      </a>

      <span
        :key="run"
        ref="bar"
        class="timer"
        :style="{
          '--bar-from': barFrom,
          animationDuration: `${barMs}ms`,
          animationPlayState: paused ? 'paused' : 'running',
        }"
        aria-hidden="true"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
import type { RoundEntry } from "@composables/useBon";

import { FEEDBACK_LOCK_MS } from "@composables/useBon";
import { routeToWord } from "@utils/helpers";
import RightIcon from "virtual:icons/lucide/circle-check";
import WrongIcon from "virtual:icons/lucide/circle-x";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

/** `hold`: an open question ("Aufhören?") stops the time. */
const props = defineProps<{ last: RoundEntry; gameOver: boolean; lives: number; hold?: boolean }>();
const emit = defineEmits<{ next: [] }>();

// How long the answer stands (SPEC F). Starting values, to be adjusted after some real rounds.
const RIGHT_MS = 1400;
const WRONG_MS = 3200;
const RESUME_MS = 1200;
const SWIPE_PX = 20;
// A tap while the card flies out and flips in is a leftover of the answer gesture (Spec §7 input lock).
const LOCK_MS = FEEDBACK_LOCK_MS;

const standing = props.last.correct && !props.gameOver ? RIGHT_MS : WRONG_MS;
// The card flies out to the side the player answered.
const guessedReal = props.last.correct === props.last.isReal;

const title = props.last.correct
  ? props.last.multiplier >= 3
    ? "Knorke, weiter so!"
    : "Richtig!"
  : "Daneben!";
const fact = props.last.isReal
  ? props.last.translation
  : props.last.category === "hochdeutsch"
    ? "Dit is Hochdeutsch."
    : "Dit Wort is erfunden.";
const delta = props.last.correct
  ? `+${props.last.points} Punkte`
  : props.lives === 0
    ? "Dit war dein letztes Leben"
    : "Ein Leben weg, die Serie beginnt neu";

const summary = computed(() => {
  const { category, correct, isReal, translation, word } = props.last;
  const what = isReal
    ? translation && `${word} heißt ${translation}.`
    : category === "hochdeutsch"
      ? `${word} ist Hochdeutsch.`
      : `${word} ist erfunden.`;
  if (correct)
    return ["Richtig!", what, `Plus ${props.last.points} Punkte.`].filter(Boolean).join(" ");
  const left = props.lives > 0 ? `Noch ${props.lives} Leben.` : "Keine Leben mehr.";
  return ["Daneben!", what, left].filter(Boolean).join(" ");
});

const paused = ref(false);
// The bar restarts (from its current scale) whenever the timer is re-armed, so both agree.
const bar = ref<HTMLElement | null>(null);
const run = ref(0);
const barFrom = ref(1);
const barMs = ref(standing);
let done = false;
let shownAt = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let downX: number | undefined;
let hovering = false;
let focused = false;

// Pointer input in the lock window is dropped without latching, so the timer still runs out.
function go(fromPointer = false) {
  if (done || props.hold) return;
  if (fromPointer && Date.now() - shownAt < LOCK_MS) {
    // A pointerdown may have paused the timer; a touch release fires no pointerleave.
    downX = undefined;
    resume();
    return;
  }
  done = true;
  clearTimeout(timer);
  emit("next");
}

function arm(ms: number) {
  clearTimeout(timer);
  timer = setTimeout(go, ms);
}

// WCAG 2.2.1: the time limit can be stopped; afterwards a short grace period runs.
function pause() {
  clearTimeout(timer);
  if (!paused.value && bar.value && typeof DOMMatrixReadOnly !== "undefined") {
    const m = getComputedStyle(bar.value).transform;
    barFrom.value = m && m !== "none" ? new DOMMatrixReadOnly(m).a : barFrom.value;
  }
  paused.value = true;
}

function resume() {
  if (done || !paused.value || hovering || focused || props.hold) return;
  paused.value = false;
  barMs.value = RESUME_MS;
  run.value++;
  arm(RESUME_MS);
}

function onEnter(e: PointerEvent) {
  hovering = e.pointerType === "mouse";
  pause();
}

function onLeave() {
  hovering = false;
  resume();
}

function onDown(e: PointerEvent) {
  downX = e.clientX;
  pause();
}

function onUp(e: PointerEvent) {
  if (downX !== undefined && Math.abs(e.clientX - downX) >= SWIPE_PX) return go(true);
  downX = undefined;
  // A mouse is still hovering: stays paused until it leaves.
  if (e.pointerType !== "mouse") resume();
}

// Only keyboard focus holds the time (e.g. on „Mehr zu …“); a click focuses too and must not.
function onFocus(e: FocusEvent) {
  if (!(e.target as Element).matches(":focus-visible")) return;
  focused = true;
  pause();
}

function onBlur() {
  focused = false;
  resume();
}

watch(
  () => props.hold,
  (hold) => (hold ? pause() : resume()),
);

onMounted(() => {
  shownAt = Date.now();
  arm(standing);
  if (props.hold) pause();
});
onBeforeUnmount(() => clearTimeout(timer));
</script>

<style lang="scss">
@use "@styles/components/bon-feedback";
</style>
