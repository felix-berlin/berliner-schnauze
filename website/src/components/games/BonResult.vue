<template>
  <div class="c-bon-result">
    <div class="inner">
      <div class="main">
        <div class="hero">
          <div>
            <h1 ref="titleRef" tabindex="-1" class="title">Aus die Maus!</h1>
            <p class="points">
              <b class="value" data-test="points">{{ score }}</b> <span>Punkte</span>
            </p>
            <p v-if="recordLine" class="record" :data-state="isRecord ? 'new' : undefined">
              {{ recordLine }}
            </p>
            <dl class="facts">
              <div>
                <dd>{{ correct }} von {{ history.length }}</dd>
                <dt>richtig</dt>
              </div>
              <div>
                <dd>{{ bestStreak }}</dd>
                <dt>beste Serie</dt>
              </div>
            </dl>
          </div>
          <span class="bear" aria-hidden="true">
            <BerlinerBaer
              :mood="endedEarly ? 'blank' : isRecord ? 'cheer' : 'thumbs-up'"
              :size="170"
            />
          </span>
        </div>

        <div class="actions">
          <button class="c-button" data-variant="primary lg" type="button" @click="emit('restart')">
            Nochmal spielen
          </button>
          <button
            class="c-button"
            data-variant="lg outline"
            type="button"
            aria-live="polite"
            @click="share"
          >
            <ShareIcon width="18" height="18" aria-hidden="true" />
            {{ copied ? "Text kopiert" : "Ergebnis teilen" }}
          </button>
        </div>
        <p v-if="shareFailed" class="problem" role="alert">
          Teilen hat nich jeklappt. Versuch es noch mal.
        </p>
      </div>

      <section
        class="place"
        aria-labelledby="bon-place-title"
        :role="retryable ? 'alert' : undefined"
      >
        <h2 id="bon-place-title" class="heading">{{ placement.title }}</h2>
        <p v-if="placement.text" class="note">{{ placement.text }}</p>
        <button
          v-if="retryable"
          class="c-button"
          data-variant="lg"
          type="button"
          @click="emit('retryFinish')"
        >
          Nochmal speichern
        </button>
        <BonPlacement v-if="rows" :around="rows" />
        <!-- Only a stored result has a game a rename can find. -->
        <div v-if="result && !endedEarly" class="name">
          <BonName :name="shownName" :tag="tag" @saved="onSaved" />
        </div>
        <a class="c-textlink" href="/games/berliner-oder-nicht/rangliste">Ganze Rangliste</a>
      </section>
    </div>

    <div v-if="history.length" class="round">
      <BonRound :history="history" />
    </div>

    <BonPlayerCode @play="emit('restart')" />
  </div>
</template>

<script setup lang="ts">
import type { BonError, RoundEntry } from "@composables/useBon";
import type { FinishResult } from "@services/bonGameApi";
import type { PublicEntry } from "@services/bonLeaderboardApi";
import type { PlayerName } from "@services/bonPlayerApi.ts";

import BonName from "@components/games/BonName.vue";
import BonPlacement from "@components/games/BonPlacement.vue";
import BonPlayerCode from "@components/games/BonPlayerCode.vue";
import BonRound from "@components/games/BonRound.vue";
import BerlinerBaer from "@components/kalle/BerlinerBaer.vue";
import { fetchLeaderboard } from "@services/bonLeaderboardApi";
import { trackEvent } from "@utils/analytics";
import { buildShareUrl } from "@utils/bonShare";
import { ANONYM, cleanName } from "payload-app/bon-names";
import ShareIcon from "virtual:icons/lucide/share";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps<{
  result?: FinishResult;
  history: RoundEntry[];
  score: number;
  bestStreak: number;
  previousHighScore: number;
  playerName: string;
  tag?: string;
  endedEarly: boolean;
  finishError?: BonError;
}>();
const emit = defineEmits<{ restart: []; retryFinish: [] }>();

// A rename on this page wins over the prop until the parent hands the same name down.
const renamed = ref<string>();
const shownName = computed(() => {
  const name = (renamed.value ?? props.playerName).trim();
  return name ? cleanName(name) : "";
});

const titleRef = ref<HTMLHeadingElement | null>(null);
// Moving focus to the heading makes screen readers announce the result.
onMounted(() => nextTick(() => titleRef.value?.focus()));

const correct = computed(() => props.history.filter((e) => e.correct).length);
// $bonStats only catches up after the phase flips, so the record is derived here; a run ended early sets none.
const isRecord = computed(() => !props.endedEarly && props.score > props.previousHighScore);
const recordLine = computed(() => {
  if (isRecord.value)
    return props.previousHighScore
      ? `Neuer Rekord, vorher ${props.previousHighScore}`
      : "Dein erster Rekord";
  return props.previousHighScore ? `Dein Rekord steht bei ${props.previousHighScore} Punkten` : "";
});

const around = ref<PublicEntry[]>();
// A retried save brings the rank later.
watch(
  () => props.result,
  (result) => (around.value = result?.around),
  { immediate: true },
);
const mine = computed(() => around.value?.find((e) => e.isMe));
const rows = computed(() => (mine.value ? around.value : undefined));
const retryable = computed(() => !props.endedEarly && props.finishError?.retryable === true);
const rank = computed(() => (mine.value ? props.result?.rank : undefined));
// This run is the one the week counts: its points are what the own row shows.
const counts = computed(() => mine.value?.score === props.score);

/** The six cases of SPEC G2. */
const placement = computed(() => {
  if (props.endedEarly)
    return {
      text: "Du hast vor dem dritten Fehler aufgehört. In die Rangliste kommen nur Runden, die zu Ende gespielt sind.",
      title: "Ohne Wertung",
    };
  if (retryable.value)
    return {
      text: "Dein Ergebnis ist nicht angekommen. Ohne Speichern fehlt die Runde in der Rangliste.",
      title: "Noch nich jespeichert",
    };
  if (props.finishError) return { text: props.finishError.message, title: "Ohne Wertung" };
  const total = props.result?.totalPlayers;
  if (!rank.value || !total)
    return { text: "Deinen Platz siehst du gleich in der Rangliste.", title: "Jespeichert" };
  const title = `Platz ${rank.value} diese Woche`;
  if (mine.value!.score > props.score)
    return {
      text: `Es zählt deine beste Runde der Woche, und die hatte ${mine.value!.score} Punkte.`,
      title,
    };
  const ahead = around.value?.find((e) => e.rank === rank.value! - 1);
  const missing = ahead ? ahead.score - mine.value!.score + 1 : 0;
  return {
    text: ahead
      ? `von ${total}, noch ${missing} ${missing === 1 ? "Punkt" : "Punkte"} bis Platz ${ahead.rank}`
      : `von ${total}, besser jeht’s nich`,
    title,
  };
});

// Latest request wins: a slow first reply must not bring the old name back after a rename.
let aroundRequest = 0;
function onSaved(saved: PlayerName) {
  renamed.value = saved.name === ANONYM ? "" : saved.name;
  // The own row shows the name at once; the neighbours are fetched again.
  around.value = around.value?.map((e) =>
    e.isMe ? { ...e, name: saved.name, tag: saved.name === ANONYM ? saved.tag : undefined } : e,
  );
  void loadAround();
}
async function loadAround() {
  if (!props.result?.rank) return;
  const request = ++aroundRequest;
  try {
    const data = await fetchLeaderboard("week", 0, 0);
    if (request === aroundRequest && data.me?.around.some((e) => e.isMe))
      around.value = data.me.around;
  } catch {
    // The result is complete without it.
  }
}

const copied = ref(false);
const shareFailed = ref(false);
let copyTimer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(copyTimer));

async function share() {
  trackEvent("Game", "Result Shared", "berliner-oder-nicht");
  shareFailed.value = false;
  const url =
    window.location.origin +
    buildShareUrl({
      bestStreak: props.bestStreak,
      correctAnswers: correct.value,
      date: new Date().toISOString(),
      playerName: shownName.value || undefined,
      score: props.score,
      totalAnswered: props.history.length,
    });
  const place = rank.value && counts.value ? `, Platz ${rank.value}` : "";
  const text = `Ick hab ${props.score} Punkte bei „Berliner oder nich?“ jeschafft${place}. Schaffst du mehr? ${url}`;
  try {
    if (navigator.share) await navigator.share({ text, title: "Berliner oder nich?" });
    else {
      await navigator.clipboard.writeText(text);
      copied.value = true;
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => (copied.value = false), 2000);
    }
  } catch (error) {
    // A dismissed share sheet is no failure; a blocked clipboard is.
    if ((error as Error).name !== "AbortError") shareFailed.value = true;
  }
}
</script>

<style lang="scss">
@use "@styles/components/bon-result";
</style>
