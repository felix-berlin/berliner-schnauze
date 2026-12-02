<template>
  <span
    v-if="code.symbols.length"
    class="c-morse-underline"
    aria-hidden="true"
    :data-state="running ? 'run' : undefined"
    :data-loop="loop ? '' : undefined"
    :style="{
      '--_loop': `${loopMs(code)}ms`,
      '--_on-dot': onShare(1),
      '--_on-dash': onShare(3),
    }"
  >
    <i
      v-for="(s, n) in code.symbols"
      :key="n"
      :data-sym="s.sym"
      :data-gap="s.gap"
      :data-state="!running || n > now ? undefined : n === now ? 'now' : 'on'"
      :style="{ '--_dl': `${s.start * UNIT_MS}ms` }"
    ></i>
    <!-- Only where a pointer can hover (SPEC §13); rendered after mount, so the h1 text in the server HTML stays the word. -->
    <span v-if="mounted && canHover" class="tip">
      <b class="head">„{{ word }}“ in Morsezeichen</b>
      <span class="letters">
        <span v-for="(l, n) in code.letters" :key="n" class="letter">
          <b>{{ l.letter }}</b>
          <span class="bars"
            ><i v-for="(c, m) in l.code" :key="m" :data-sym="c === '.' ? 'dot' : 'dash'"></i
          ></span>
        </span>
      </span>
      <span class="foot"
        >Kurz und lang wie beim Funken. Beim Abspielen läuft’s im Takt der Aussprache mit.</span
      >
    </span>
  </span>
</template>

<script setup lang="ts">
import { END_UNITS, loopMs, morse, UNIT_MS } from "@lib/morse.ts";
import { useMediaQuery, useMounted, usePreferredReducedMotion } from "@vueuse/core";
import { computed } from "vue";

const props = defineProps<{
  word: string;
  /** The pronunciation is playing; with a `progress` the loop stops and the symbols follow it. */
  playing?: boolean;
  /** Playback position, 0..1 of the audio's duration; unset while it is unknown (the loop keeps running). */
  progress?: number;
}>();

const clamp01 = (n: number): number => (Number.isFinite(n) ? Math.min(Math.max(n, 0), 1) : 0);
const code = computed(() => morse(props.word));
const canHover = useMediaQuery("(hover: hover)");
const reducedMotion = usePreferredReducedMotion();
// The media queries answer on the client's first render already, the server knows neither: hold their effect until
// mounted, so hydration sees the server markup (no tooltip, looping).
const mounted = useMounted();
const loop = computed(() => !mounted.value || reducedMotion.value !== "reduce");

// Share of one loop a symbol stays lit (dot 1 unit, dash 3); feeds the loop's linear() easing.
const onShare = (units: number) =>
  `${Math.round((units / (code.value.units + END_UNITS)) * 10000) / 100}%`;

// While playing, the unit is the audio's duration / all units: progress maps onto the symbols' start times.
const running = computed(() => props.playing && props.progress !== undefined);
const now = computed(() => {
  const t = clamp01(props.progress ?? 0) * code.value.units;
  return code.value.symbols.findLastIndex((s) => s.start <= t);
});
</script>

<style lang="scss">
@use "@styles/components/morse-underline";
</style>
