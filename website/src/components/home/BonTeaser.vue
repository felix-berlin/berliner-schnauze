<template>
  <!-- keydown on the root: the arrow keys answer only while the focus is inside the teaser (docs/design/startseite-v20/SPEC.md §9). -->
  <div class="c-home-bon" @keydown="onKey">
    <div class="inner">
      <div class="intro">
        <h2>Berliner oder nich?</h2>
        <p class="sub">
          Echtet Berlinerisch oder frei erfunden? Lies dit Wort, entscheide dich. 20 Karten, 3
          Leben, und für jede Serie jibt’s mehr Punkte.
        </p>
        <!-- role="list": Safari drops list semantics of an unstyled list. -->
        <ol class="mult" role="list" aria-label="Multiplikator">
          <li v-for="s in steps" :key="s.from">
            <span v-if="s.from > 0">ab {{ s.from }}</span>
            <b>×{{ s.mult }}</b>
          </li>
        </ol>
        <div class="actions">
          <a class="play" :href="PLAY">
            Jetzt spielen <IconArrowRight class="arrow" aria-hidden="true" />
          </a>
          <a class="board" :href="`${GAME}/rangliste`">Rangliste dieser Woche</a>
        </div>
        <p class="rounds"><b>{{ roundsToday.toLocaleString("de-DE") }}</b> Runden heute jespielt</p>
      </div>

      <div v-if="card" class="trial">
        <div class="stack">
          <span class="back" aria-hidden="true" />
          <span class="back" aria-hidden="true" />
          <div
            v-if="!shown"
            class="card"
            :data-state="answer === null ? undefined : answer ? 'yes' : 'no'"
            @pointerdown="trial.onPointerDown"
            @pointerup="onSwipe"
          >
            <p class="label">Is ditt Berlinerisch?</p>
            <p class="word">{{ card.word }}</p>
            <p v-if="card.wrongShare !== undefined" class="note">
              Die am häufigsten falsch jeratene Karte
            </p>
          </div>
          <!-- The trial card never calls the BON API: it does not count for the ranking (SPEC §9). -->
          <div class="status" role="status">
            <div v-if="result" class="result" :data-state="result.correct ? 'ok' : 'wrong'">
              <p ref="resultHeading" class="head" tabindex="-1">{{ result.head }}</p>
              <p class="text">
                <b>{{ card.word }}</b> {{ result.fact }}
                <template v-if="card.wrongShare !== undefined"
                  >{{ card.wrongShare }} % haben hier „{{ result.wrongLabel }}“ jetippt.</template
                >
              </p>
              <div class="links">
                <a v-if="card.isReal && card.slug" :href="routeToWord(card.slug)"
                  >{{ card.word }} nachschlagen</a
                >
                <a class="go" :href="PLAY"
                  >Weiterspielen <IconArrowRight class="arrow" aria-hidden="true"
                /></a>
              </div>
              <button class="again" type="button" @click="reset">Nochmal die Probekarte</button>
            </div>
          </div>
        </div>
        <template v-if="answer === null">
          <div class="answers">
            <button
              ref="firstAnswer"
              type="button"
              aria-keyshortcuts="ArrowLeft"
              @click="give(false)"
            >
              ← Nee, erfunden
            </button>
            <button type="button" aria-keyshortcuts="ArrowRight" @click="give(true)">
              Ja, Berlinerisch →
            </button>
          </div>
          <p class="hint">
            <span class="keys">Jeht ooch mit den Pfeiltasten.</span>
            <span class="swipe">Jeht ooch mit Wischen.</span>
          </p>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BonCard, BonStep } from "payload-app/home-stats-load";

import { useTrialCard } from "@composables/useTrialCard";
import { trackEvent } from "@utils/analytics";
import { routeToWord } from "@utils/helpers.ts";
import { computed, defineAsyncComponent, nextTick, useTemplateRef } from "vue";

const IconArrowRight = defineAsyncComponent(() => import("virtual:icons/lucide/arrow-right"));

const props = defineProps<{
  steps: BonStep[];
  roundsToday: number;
  card: BonCard | null;
}>();

const GAME = "/games/berliner-oder-nicht";
// The play links start a run at once (SPEC L3).
const PLAY = `${GAME}#los`;

const heading = useTemplateRef<HTMLElement>("resultHeading");
const firstAnswer = useTemplateRef<HTMLElement>("firstAnswer");
const trial = useTrialCard((yes) => trackEvent("Home", "Bon teaser answered", yes ? "yes" : "no"));
const { answer, shown } = trial;
const focusResult = () => heading.value?.focus();
const give = (yes: boolean) => trial.give(yes, focusResult);

const result = computed(() => {
  const c = props.card;
  if (!shown.value || !c || answer.value === null) return null;
  const correct = answer.value === c.isReal;
  return {
    correct,
    // TODO(startseite): copy for fake words („Richtig, ditt is erfunden!“, „is frei erfunden.“) to be confirmed.
    fact: c.isReal
      ? c.meaning
        ? `is echtet Berlinerisch: ${c.meaning}.`
        : "is echtet Berlinerisch."
      : "is frei erfunden.",
    head: correct
      ? c.isReal
        ? "Richtig, ditt is Berlinerisch!"
        : "Richtig, ditt is erfunden!"
      : "Knapp daneben!",
    // What most players got wrong: the opposite of the truth.
    wrongLabel: c.isReal ? "erfunden" : "Berlinerisch",
  };
});

const reset = async () => {
  trackEvent("Home", "Bon teaser reset", "");
  trial.reset();
  await nextTick();
  firstAnswer.value?.focus();
};

const onKey = (e: KeyboardEvent) => props.card && trial.onKey(e, focusResult);
const onSwipe = (e: PointerEvent) => trial.onPointerUp(e, focusResult);
</script>

<style lang="scss">
@use "@styles/components/home-bon";
</style>
