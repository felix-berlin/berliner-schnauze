<template>
  <div
    ref="root"
    class="c-bon-card"
    data-track-content
    data-content-name="Bon Card"
    :data-content-piece="word"
    data-content-target="javascript:answer"
  >
    <div class="stack">
      <span class="edge" data-depth="2" aria-hidden="true" />
      <span class="edge" data-depth="1" aria-hidden="true" />

      <!-- Feedback takes the card's place; the answer buttons stay, so focus stays put (Spec §15). -->
      <div v-if="state === 'feedback'" class="slot" data-slot>
        <slot />
      </div>

      <section v-else-if="state === 'loading'" class="face" aria-busy="true">
        <span class="c-skeleton" data-variant="title" aria-hidden="true" />
        <p class="note" role="status">Neue Karten werden jemischt …</p>
      </section>

      <section v-else-if="state === 'error'" class="face" role="alert">
        <h2 class="problem">Hat nich jeklappt</h2>
        <p v-if="error?.retryable !== false" class="note">
          Die Karten sind nicht angekommen. Deine Punkte und Leben bleiben dir.
        </p>
        <p v-else class="note">{{ error.message }} Diese Runde geht nicht weiter.</p>
        <button class="c-button" data-variant="card" type="button" @click="emit('retry')">
          {{ error?.retryable === false ? "Neue Runde" : "Nochmal versuchen" }}
        </button>
      </section>

      <section
        v-else
        ref="cardRef"
        aria-labelledby="bon-word"
        aria-describedby="bon-question"
        class="face"
        data-kind="question"
        :data-state="hint ? 'hint' : undefined"
        :style="dragStyle"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="onUp"
        @pointercancel="reset"
      >
        <p class="count">Karte {{ number }}</p>
        <p id="bon-question" class="question">Berlinerisch oder nich?</p>
        <h2 id="bon-word" class="word">{{ word }}</h2>

        <span class="overlay" data-side="nee" :style="overlay(-1)" aria-hidden="true">Nee</span>
        <span class="overlay" data-side="ja" :style="overlay(1)" aria-hidden="true">Ja</span>

        <div v-if="hint" class="swipe-hint" aria-hidden="true">
          <HandIcon class="swipe-hint-icon" width="32" height="32" />
        </div>
      </section>
    </div>

    <div class="answers">
      <BonAnswers
        :locked="locked || state !== 'question'"
        :chosen="state === 'feedback' ? chosen : undefined"
        @answer="answer"
      />
    </div>

    <p class="how">{{ how }}</p>

    <div class="end">
      <div v-if="asking" class="ask" role="alertdialog" aria-labelledby="bon-ask">
        <p id="bon-ask"><b>Aufhören?</b> Dann zählt die Runde nicht für die Rangliste.</p>
        <span class="ask-actions">
          <button ref="stay" class="c-button" data-variant="card" type="button" @click="close">
            Weiterspielen
          </button>
          <button class="c-textlink" data-variant="strong" type="button" @click="emit('end')">
            Runde beenden
          </button>
        </span>
      </div>
      <button
        v-else
        ref="endLink"
        class="c-textlink"
        data-variant="quiet"
        type="button"
        @click="askEnd"
      >
        Runde beenden
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BonError } from "@composables/useBon";

import BonAnswers from "@components/games/BonAnswers.vue";
import { useContentTracking } from "@composables/useContentTracking";
import { trackContentImpressionsWithinNode } from "@utils/analytics";
import { useEventListener, useMediaQuery, useTimeoutFn } from "@vueuse/core";
import { computed, defineAsyncComponent, nextTick, onMounted, ref, watch } from "vue";

const HandIcon = defineAsyncComponent(() => import("virtual:icons/lucide/hand"));

const props = defineProps<{
  state: "question" | "feedback" | "loading" | "error";
  word: string;
  /** Counts on across all deals. */
  number: number;
  showSwipeHint: boolean;
  locked: boolean;
  /** The side the player answered, while the feedback shows. */
  chosen?: boolean;
  /** Something was answered, so ending the run loses something and asks first. */
  answered: boolean;
  lastLife?: boolean;
  error?: BonError;
}>();

const emit = defineEmits<{
  answer: [real: boolean];
  end: [];
  retry: [];
}>();

const root = ref<HTMLElement | null>(null);
const cardRef = ref<HTMLElement | null>(null);
useContentTracking(root);
// The card persists across words (focus stays), so each new word is tracked again; the first one
// is covered by useContentTracking.
watch(
  () => props.word,
  async () => {
    await nextTick();
    if (root.value) trackContentImpressionsWithinNode(root.value);
  },
);

const coarse = useMediaQuery("(pointer: coarse)");
const how = computed(() => {
  if (props.state === "feedback") {
    if (props.lastLife) return "Gleich kommt dein Ergebnis.";
    return coarse.value
      ? "Geht gleich weiter. Tippen für sofort."
      : "Geht gleich weiter. Maus auf der Karte hält an.";
  }
  return coarse.value ? "Wischen geht auch." : "Die Pfeiltasten gehen auch.";
});

/** Owned by the parent, which also holds the feedback and the keys while it is open. */
const asking = defineModel<boolean>("asking", { default: false });
const stay = ref<HTMLButtonElement>();
const endLink = ref<HTMLButtonElement>();

async function askEnd() {
  if (!props.answered) return emit("end");
  asking.value = true;
  await nextTick();
  stay.value?.focus();
}

async function close() {
  asking.value = false;
  await nextTick();
  endLink.value?.focus();
}
// Escape means „Weiterspielen“ wherever the focus went.
useEventListener(document, "keydown", (e: KeyboardEvent) => {
  if (asking.value && e.key === "Escape") void close();
});

// Swipe thresholds (Spec §10): 30 % of the card width, or a flick faster than 0.5 px/ms.
const DISTANCE = 0.3;
const VELOCITY = 0.5;
const MAX_ROTATION = 14;

function answer(real: boolean) {
  if (!props.locked) emit("answer", real);
}

const hint = ref(props.showSwipeHint);
const { start: startHint, stop: stopHint } = useTimeoutFn(() => (hint.value = false), 3000, {
  immediate: false,
});
onMounted(() => props.showSwipeHint && startHint());

let gesture: { x: number; at: number; width: number } | undefined;
const dx = ref(0);
const dragging = ref(false);

function onDown(e: PointerEvent) {
  if (props.locked || (e.pointerType === "mouse" && e.button !== 0)) return;
  const width = cardRef.value?.getBoundingClientRect().width || 1;
  gesture = { at: Date.now(), width, x: e.clientX };
  (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
}

function onMove(e: PointerEvent) {
  if (!gesture) return;
  dx.value = e.clientX - gesture.x;
  dragging.value = true;
  hint.value = false;
  stopHint();
}

function onUp(e: PointerEvent) {
  if (!gesture) return;
  const { at, width, x } = gesture;
  const moved = e.clientX - x;
  const fast = Math.abs(moved) / Math.max(Date.now() - at, 1) > VELOCITY;
  reset();
  // A tap or a tiny twitch is never a flick.
  if (Math.abs(moved) >= 20 && (Math.abs(moved) > width * DISTANCE || fast)) answer(moved > 0);
}

function reset() {
  gesture = undefined;
  dx.value = 0;
  dragging.value = false;
}

const dragStyle = computed(() => {
  if (!dragging.value) return undefined;
  const deg = Math.max(
    -MAX_ROTATION,
    Math.min(MAX_ROTATION, (dx.value / (gesture?.width || 1)) * 40),
  );
  return {
    cursor: "grabbing",
    transform: `translateX(${dx.value}px) rotate(${+deg.toFixed(1)}deg)`,
    transition: "none",
  };
});

// Opacity follows the drag towards the given side and reaches 1 at the answer threshold.
function overlay(side: -1 | 1) {
  if (!dragging.value || dx.value * side <= 0) return undefined;
  const reach = (gesture?.width || 1) * DISTANCE;
  return { opacity: Math.min(Math.abs(dx.value) / reach, 1) };
}
</script>

<style lang="scss">
@use "@styles/components/bon-card";
</style>
