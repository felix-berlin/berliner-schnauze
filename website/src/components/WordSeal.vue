<template>
  <span v-if="audioUrl" class="c-word-seal">
    <button
      type="button"
      class="play"
      :aria-label="playing ? 'Anhalten' : `${word} anhören`"
      @click="toggle"
    >
      <IconPause v-if="playing" />
      <IconPlay v-else />
    </button>
    <audio
      ref="audio"
      :src="audioUrl"
      preload="none"
      @ended="finish"
      @error="onError"
      @pause="finish"
    ></audio>
  </span>
</template>

<script setup lang="ts">
import { createToastNotify } from "@stores/toastNotify.ts";
import { reportError } from "@utils/reportError.ts";
import { useRafFn } from "@vueuse/core";
import { defineAsyncComponent, ref, useTemplateRef } from "vue";

const IconPlay = defineAsyncComponent(() => import("virtual:icons/lucide/play"));
const IconPause = defineAsyncComponent(() => import("virtual:icons/lucide/pause"));

const props = defineProps<{
  word: string;
  audioUrl?: string;
}>();
// progress: playback position 0..1 for the Morse underline (wortseite-v22 SPEC §13); only emitted for a finite duration.
const emit = defineEmits<{ play: []; progress: [value: number]; end: [] }>();

const audio = useTemplateRef<HTMLAudioElement>("audio");
const playing = ref(false);

const { pause: stopTicks, resume: startTicks } = useRafFn(
  () => {
    const el = audio.value;
    const d = el?.duration;
    // A stream or a file without a known length has no position: no event, the underline keeps looping.
    if (el && d && Number.isFinite(d)) emit("progress", Math.min(1, el.currentTime / d));
  },
  { immediate: false },
);

const finish = (): void => {
  stopTicks();
  // pause also fires after ended and after our own pause(): emit "end" once per run.
  if (!playing.value) return;
  playing.value = false;
  emit("end");
};

// The file broke while loading or playing (play() may already have resolved).
const onError = (): void => {
  if (!playing.value) return;
  finish();
  reportError(new Error(`[seal] audio error: ${props.audioUrl}`));
  createToastNotify({ message: "Die Aufnahme lässt sich nich abspielen.", status: "error" });
};

async function toggle(): Promise<void> {
  const el = audio.value;
  if (!el) return;
  if (playing.value) {
    el.pause();
    finish();
    return;
  }
  playing.value = true;
  emit("play");
  try {
    await el.play();
  } catch (error) {
    finish();
    // AbortError: a pause cut the load off, not a broken file.
    if (error instanceof DOMException && error.name === "AbortError") return;
    reportError(new Error(`[seal] playback failed: ${props.audioUrl}`, { cause: error }));
    createToastNotify({ message: "Die Aufnahme lässt sich nich abspielen.", status: "error" });
    return;
  }
  // Progress starts with the sound, not with the click: the file only loads now (preload="none").
  if (playing.value) startTicks();
}
</script>

<style lang="scss">
@use "@styles/components/word-seal";
</style>
