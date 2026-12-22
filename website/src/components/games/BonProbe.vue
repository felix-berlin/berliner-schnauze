<template>
  <div class="c-bon-probe" @keydown="onKey">
    <div class="stack">
      <span class="bear" aria-hidden="true">
        <BerlinerBaer variant="peek" :size="210" />
      </span>
      <span class="edge" data-depth="2" aria-hidden="true" />
      <span class="edge" data-depth="1" aria-hidden="true" />
      <div
        class="face"
        :data-state="hint && !answered ? 'hint' : undefined"
        @pointerdown="
          (e) => {
            hint = false;
            trial.onPointerDown(e);
          }
        "
        @pointerup="(e) => trial.onPointerUp(e, focusResult)"
        @pointercancel="trial.onPointerCancel"
      >
        <template v-if="!shown">
          <p class="question">Is dit Berlinerisch?</p>
          <p class="word">{{ card.word }}</p>
          <div v-if="hint && !answered" class="swipe-hint" aria-hidden="true">
            <HandIcon class="swipe-hint-icon" width="32" height="32" />
          </div>
        </template>
        <div v-else class="result">
          <p ref="head" class="head" tabindex="-1">
            <component :is="correct ? RightIcon : WrongIcon" class="icon" aria-hidden="true" />
            <b :data-state="correct ? 'right' : 'wrong'">{{ correct ? "Richtig!" : "Daneben!" }}</b>
          </p>
          <p class="word" data-kind="turned">{{ card.word }}</p>
          <p v-if="fact" class="fact">{{ fact }}</p>
          <a
            v-if="!correct && card.isReal && card.slug"
            class="c-textlink"
            data-variant="strong"
            :href="routeToWord(card.slug)"
            target="_blank"
            rel="noopener"
            >Mehr zu {{ card.word }}</a
          >
          <button
            class="c-button"
            data-variant="card"
            type="button"
            :aria-disabled="offline ? 'true' : undefined"
            @click="emit('start')"
          >
            Jetzt richtig spielen
          </button>
        </div>
      </div>
    </div>

    <div class="answers">
      <BonAnswers
        :locked="answered"
        :chosen="answer ?? undefined"
        @answer="(real) => trial.give(real, focusResult)"
      />
    </div>
    <p class="note" role="status">
      {{
        !shown
          ? "Karte zum Ausprobieren, zählt noch nicht."
          : correct
            ? "Du hast den Bogen raus."
            : "Macht nichts, die zählte noch nicht."
      }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { BonCard } from "payload-app/home-stats-load";

import BonAnswers from "@components/games/BonAnswers.vue";
import BerlinerBaer from "@components/kalle/BerlinerBaer.vue";
import { useTrialCard } from "@composables/useTrialCard";
import { routeToWord } from "@utils/helpers";
import { useTimeoutFn } from "@vueuse/core";
import RightIcon from "virtual:icons/lucide/circle-check";
import WrongIcon from "virtual:icons/lucide/circle-x";
import HandIcon from "virtual:icons/lucide/hand";
import { computed, onMounted, ref, useTemplateRef } from "vue";

/** The trial card of the start (docs/design/bon-v2/SPEC.md D1): the same card as the home teaser, no BON call. */
const props = defineProps<{ card: BonCard; offline: boolean }>();
const emit = defineEmits<{ start: [] }>();

const head = useTemplateRef<HTMLElement>("head");
const focusResult = () => head.value?.focus();
const trial = useTrialCard();
const { answer, answered, shown } = trial;
const onKey = (e: KeyboardEvent) => trial.onKey(e, focusResult);

// Shows how to play: the same wiggle and swiping hand as on the first card of a run. Gone once touched.
const hint = ref(false);
const { start: hideHint } = useTimeoutFn(() => (hint.value = false), 3000, { immediate: false });
onMounted(() => {
  hint.value = true;
  hideHint();
});

const correct = computed(() => answer.value === props.card.isReal);
const fact = computed(() => (props.card.isReal ? props.card.meaning : "Dit Wort is erfunden."));
</script>

<style lang="scss">
@use "@styles/components/bon-probe";
</style>
