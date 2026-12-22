<template>
  <div class="c-bon-leaderboard">
    <div class="inner">
      <BonCrumbs page="Rangliste" />
      <header class="header">
        <h1 class="title">Rangliste</h1>
        <p class="lead">{{ totalLabel }}</p>
        <div class="periods" role="group" aria-label="Zeitraum">
          <button
            v-for="p in PERIODS"
            :key="p.id"
            class="c-choice"
            data-variant="chip"
            type="button"
            :aria-pressed="p.id === period ? 'true' : 'false'"
            @click="pick(p.id)"
          >
            {{ p.label }}
          </button>
        </div>
      </header>

      <div class="columns" :data-state="unplayed ? 'first' : undefined">
        <section class="board" aria-labelledby="bon-leaderboard-title">
          <h2 id="bon-leaderboard-title" class="u-sr-only">{{ periodTitle }}</h2>

          <div
            v-if="status === 'loading'"
            class="skeleton"
            aria-busy="true"
            aria-label="Rangliste wird jeladen"
          >
            <span v-for="n in 8" :key="n" class="skeleton-row">
              <span class="c-skeleton" />
              <span class="c-skeleton" :style="{ inlineSize: `${SKELETON_WIDTHS[n - 1]}%` }" />
              <span class="c-skeleton" />
            </span>
          </div>

          <div v-else-if="status === 'error'" class="c-state" data-variant="error" role="alert">
            <AlertIcon width="18" height="18" aria-hidden="true" />
            <span class="body">
              <b>Hat nich jeklappt</b>
              <span>Die Rangliste ist gerade nicht zu erreichen.</span>
              <span class="actions">
                <button class="c-button" data-variant="card" type="button" @click="load()">
                  Nochmal versuchen
                </button>
              </span>
            </span>
          </div>

          <div v-else-if="!entries.length" class="empty">
            <b>Hier ist noch Platz</b>
            <span>In diesem Zeitraum hat noch keiner gespielt.</span>
            <a class="c-button" data-variant="primary card" :href="GAME_PATH">Los jeht’s</a>
          </div>

          <template v-else>
            <div class="row" data-kind="head" aria-hidden="true">
              <span class="rank">Platz</span>
              <span>Name</span>
              <span class="metric">richtig</span>
              <span class="metric">Serie</span>
              <span class="metric">wann</span>
              <span class="score">Punkte</span>
            </div>
            <ol class="list" role="list" :aria-label="periodTitle">
              <template
                v-for="item in items"
                :key="item.gap ? 'gap' : item.entry.isMe ? 'me' : item.entry.rank"
              >
                <li v-if="item.gap" class="gap" aria-hidden="true">…</li>
                <li v-else>
                  <div
                    :ref="item.entry.isMe ? setMine : undefined"
                    class="row"
                    :tabindex="item.entry.isMe ? -1 : undefined"
                    :aria-current="item.entry.isMe ? 'true' : undefined"
                  >
                    <span class="rank" :data-state="item.entry.rank <= 3 ? 'top' : undefined">
                      <span class="u-sr-only">Platz</span> {{ item.entry.rank }}
                    </span>
                    <span class="name">
                      <b
                        >{{ item.entry.name
                        }}<template v-if="item.entry.tag"> #{{ item.entry.tag }}</template></b
                      >
                      <span v-if="item.entry.isMe" class="you">(du)</span>
                      <small class="sub">
                        {{ item.entry.accuracy }} % richtig, Serie {{ item.entry.bestStreak }}
                      </small>
                      <template v-if="reporting && !item.entry.isMe">
                        <small v-if="reported.includes(item.entry.id)">Gemeldet, danke!</small>
                        <button
                          v-else
                          class="c-textlink"
                          type="button"
                          :aria-label="`${item.entry.name}${item.entry.tag ? ` #${item.entry.tag}` : ''} melden`"
                          @click="report(item.entry.id)"
                        >
                          Melden
                        </button>
                      </template>
                    </span>
                    <span class="metric">{{ item.entry.accuracy }} %</span>
                    <span class="metric">{{ item.entry.bestStreak }}</span>
                    <span class="metric">{{ relativeDay(item.entry.finishedAt) }}</span>
                    <b class="score">{{ fmt(item.entry.score) }}</b>
                  </div>
                </li>
              </template>
            </ol>
            <div class="footer">
              <button
                v-if="shown.length < total"
                class="c-textlink"
                data-variant="strong"
                type="button"
                :aria-disabled="loadingMore ? 'true' : undefined"
                @click="more"
              >
                Mehr anzeigen
              </button>
              <button
                class="c-textlink"
                data-variant="quiet"
                type="button"
                :aria-pressed="reporting ? 'true' : 'false'"
                @click="reporting = !reporting"
              >
                Namen melden
              </button>
              <span v-if="moreError" role="alert">{{ moreError }}</span>
              <span v-if="reportError" role="alert">{{ reportError }}</span>
            </div>
          </template>
        </section>

        <aside v-if="status === 'ready'" class="aside">
          <section class="mine" aria-labelledby="bon-lb-me-title">
            <template v-if="me">
              <h2 id="bon-lb-me-title" class="mine-title">Dein Platz</h2>
              <p class="place"><b>{{ me.rank }}</b> <span>von {{ fmt(total) }}</span></p>
              <p>Mit {{ fmt(me.score) }} Punkten. {{ toNext }}</p>
              <a class="c-button" data-variant="primary card" :href="GAME_PATH">Nochmal spielen</a>
              <BonName v-if="player" :name="player.name" :tag="player.tag" @saved="onSaved" />
            </template>
            <template v-else>
              <h2 id="bon-lb-me-title" class="mine-title">Du fehlst hier noch</h2>
              <p>Spiel eine Runde, dann siehst du, wo du landest.</p>
              <a
                class="c-button"
                :data-variant="entries.length ? 'primary card' : 'card'"
                :href="GAME_PATH"
                >Los jeht’s</a
              >
              <BonRedeem />
            </template>
          </section>
        </aside>
      </div>

      <div
        v-if="!isDesktop && me && status === 'ready' && entries.length && !mineInView"
        ref="bar"
        class="sticky"
        role="region"
        aria-label="Dein Platz in Kürze"
      >
        <b class="sticky-rank">{{ me.rank }}</b>
        <span class="sticky-text">
          <b>{{ fmt(me.score) }} Punkte</b>
          <small>von {{ fmt(total) }} {{ current.meta }}</small>
        </span>
        <button class="c-textlink" data-variant="strong" type="button" @click="jump">Zu mir</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { LeaderboardReply, Period, PublicEntry } from "@services/bonLeaderboardApi";

import BonCrumbs from "@components/games/BonCrumbs.vue";
import BonName from "@components/games/BonName.vue";
import BonRedeem from "@components/games/BonRedeem.vue";
import { fetchLeaderboard, reportName } from "@services/bonLeaderboardApi";
import { fetchPlayerName, type PlayerName } from "@services/bonPlayerApi.ts";
import { placeAhead } from "@utils/bonAhead";
import { navigationSettled, vt } from "@utils/viewTransition";
import {
  useIntersectionObserver,
  useLocalStorage,
  useMediaQuery,
  useResizeObserver,
} from "@vueuse/core";
import AlertIcon from "virtual:icons/lucide/circle-alert";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

const GAME_PATH = "/games/berliner-oder-nicht";
const PAGE = 25;
const MOBILE_TOP = 10;
const SKELETON_WIDTHS = [60, 45, 70, 52, 38, 66, 48, 58];
const PERIODS: { id: Period; label: string; meta: string }[] = [
  { id: "week", label: "Diese Woche", meta: "diese Woche" },
  { id: "month", label: "Dieser Monat", meta: "diesen Monat" },
  { id: "all", label: "Insgesamt", meta: "bisher" },
];

type Item = { gap: true } | { gap?: false; entry: PublicEntry };

// Same 808px as mx.breakpoint("word") in the stylesheet.
const isDesktop = useMediaQuery("(min-width: 808px)");

const period = ref<Period>("week");
// The period the list shows: it trails `period` while a switch is loading behind the old list.
const listed = ref<Period>("week");
const status = ref<"loading" | "ready" | "error">("loading");
const entries = ref<PublicEntry[]>([]);
const total = ref(0);
const me = ref<LeaderboardReply["me"]>();
const expanded = ref(false);
const loadingMore = ref(false);
const player = ref<PlayerName>();
const reporting = ref(false);
const reportError = ref("");
const moreError = ref("");
// Without storage a name can be reported again after a reload; the server counts it once.
const reported = useLocalStorage<number[]>("bs-reported-bon-names", []);

const fmt = (n: number) => n.toLocaleString("de-DE");
const current = computed(() => PERIODS.find((p) => p.id === listed.value)!);
const periodTitle = computed(() => `Rangliste ${current.value.label}`);
const totalLabel = computed(() => {
  if (status.value !== "ready" || !total.value) return "Es zählt die beste Runde.";
  const who = total.value === 1 ? "1 Person hat" : `${fmt(total.value)} Leute haben`;
  return `${who} ${current.value.meta} gespielt. Es zählt die beste Runde.`;
});
const toNext = computed(() => {
  const mine = me.value;
  const ahead = mine && placeAhead(mine.around, mine.rank, mine.score);
  return ahead ? `Noch ${fmt(ahead.missing)} bis Platz ${ahead.rank}.` : "Besser jeht’s nich.";
});
// Not in this period's list yet: the box about playing comes first on mobile.
const unplayed = computed(() => status.value === "ready" && !me.value && entries.value.length > 0);

// Mobile shows the top 10 until "Mehr anzeigen" is pressed; desktop shows everything loaded.
const shown = computed(() =>
  isDesktop.value || expanded.value ? entries.value : entries.value.slice(0, MOBILE_TOP),
);
// Behind the list: the own row with one neighbour each side, after a gap when it is not next in line.
const items = computed<Item[]>(() => {
  const list: Item[] = shown.value.map((entry) => ({ entry }));
  const mine = me.value;
  if (!mine) return list;
  const last = shown.value.at(-1)?.rank ?? 0;
  const extra = mine.around.filter((e) => Math.abs(e.rank - mine.rank) <= 1 && e.rank > last);
  if (extra[0] && extra[0].rank > last + 1) list.push({ gap: true });
  return list.concat(extra.map((entry) => ({ entry })));
});

// Latest request wins: a slow reply of the period the visitor left must not overwrite the list.
let request = 0;
async function load(keepList = false): Promise<void> {
  const mine = ++request;
  const asked = period.value;
  if (!keepList) status.value = "loading";
  moreError.value = "";
  try {
    const data = await fetchLeaderboard(asked, 0, PAGE);
    if (mine !== request) return;
    // The morph from the result lands on the skeleton row; the rows wait until it is over (Spec §13, `bon-me`).
    await navigationSettled();
    if (mine !== request) return;
    const apply = () => {
      entries.value = data.entries;
      total.value = data.total;
      me.value = data.me;
      listed.value = asked;
      expanded.value = false;
      status.value = "ready";
    };
    // A period switch keeps the old list up and swaps it in a transition (Spec §13).
    if (keepList) vt(apply, "period");
    else apply();
  } catch {
    // A failed refresh of the period already shown keeps its list.
    if (mine === request && !(keepList && listed.value === asked)) status.value = "error";
  }
}

async function more(): Promise<void> {
  if (loadingMore.value) return;
  if (shown.value.length < entries.value.length) {
    expanded.value = true;
    return;
  }
  const mine = request;
  loadingMore.value = true;
  moreError.value = "";
  try {
    const data = await fetchLeaderboard(period.value, entries.value.length, PAGE);
    if (mine === request) {
      entries.value = entries.value.concat(data.entries);
      // An empty page although the total says more: stop offering "Mehr anzeigen".
      if (!data.entries.length) total.value = entries.value.length;
    }
  } catch {
    if (mine === request) moreError.value = "Die Rangliste ist gerade nicht zu erreichen.";
  } finally {
    loadingMore.value = false;
  }
}

function pick(next: Period): void {
  if (next === period.value) return;
  period.value = next;
  void load(status.value === "ready" && entries.value.length > 0);
}

// The sticky bar shows only while the own row is out of sight.
const mineRow = ref<HTMLElement | null>(null);
const mineInView = ref(false);
const setMine = (el: unknown) => (mineRow.value = el as HTMLElement | null);
useIntersectionObserver(mineRow, ([entry]) => (mineInView.value = !!entry?.isIntersecting));

// Toasts sit above the bar.
const bar = ref<HTMLElement | null>(null);
const lift = (px: number) => {
  const root = document.documentElement.style;
  if (px) root.setProperty("--toast-container-lift", `${px}px`);
  else root.removeProperty("--toast-container-lift");
};
useResizeObserver(bar, () => lift(bar.value?.offsetHeight ?? 0));
watch(bar, (el) => !el && lift(0));
onBeforeUnmount(() => lift(0));

function jump(): void {
  mineRow.value?.scrollIntoView({ block: "center" });
  mineRow.value?.focus({ preventScroll: true });
}

async function report(id: number): Promise<void> {
  reportError.value = "";
  try {
    await reportName(id);
  } catch (error) {
    // 404: the game is gone, so there is nothing left to report; any other error stays retryable.
    if ((error as { status?: number }).status !== 404) {
      reportError.value = (error as Error).message;
      return;
    }
  }
  reported.value = [...reported.value, id];
}

const rtf = new Intl.RelativeTimeFormat("de", { numeric: "auto" });
function relativeDay(iso: string): string {
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(new Date(iso)) - startOfDay(new Date())) / 86_400_000);
  if (days > -14) return rtf.format(days, "day");
  if (days > -60) return rtf.format(Math.round(days / 7), "week");
  if (days > -730) return rtf.format(Math.round(days / 30), "month");
  return rtf.format(Math.round(days / 365), "year");
}

// Only a failed or missing name hides the editor; the list works without it.
async function loadPlayer(): Promise<void> {
  try {
    player.value = await fetchPlayerName();
  } catch (error) {
    // The board works without the own name; only the rename editor stays out.
    console.warn("[bon] own name not loaded:", error);
    player.value = undefined;
  }
}

// The saved name shows in every row of the list, so it is fetched again.
function onSaved(saved: PlayerName): void {
  player.value = saved;
  void load(true);
}

onMounted(() => {
  void load();
  void loadPlayer();
});
</script>

<style lang="scss">
@use "@styles/components/bon-leaderboard";
@use "@styles/objects/bon-leaderboard-motion";
</style>
