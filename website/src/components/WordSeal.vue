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
    <audio ref="audio" :src="audioUrl" preload="none" @ended="finish"></audio>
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
// progress: playback position 0..1 for the Morse underline (wortseite-v22 SPEC §13); 0 while the duration is unknown.
const emit = defineEmits<{ play: []; progress: [value: number]; end: [] }>();

const audio = useTemplateRef<HTMLAudioElement>("audio");
const playing = ref(false);

const { pause: stopTicks, resume: startTicks } = useRafFn(
  () => {
    const el = audio.value;
    const d = el?.duration;
    emit("progress", el && d && Number.isFinite(d) ? el.currentTime / d : 0);
  },
  { immediate: false },
);

const finish = (): void => {
  stopTicks();
  playing.value = false;
  emit("end");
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
