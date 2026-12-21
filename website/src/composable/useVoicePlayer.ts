import type { AudioRow } from "@services/payload/words.ts";

import { createToastNotify, type ToastOptions } from "@stores/toastNotify.ts";
import { trackEvent } from "@utils/analytics";
import { reportError } from "@utils/reportError.ts";
import { reportWord } from "@utils/wordPulse.ts";
import { ref } from "vue";

/** Shared by every audio player (WordSeal too): one text for a recording that will not play. */
export const SOUND_FAILED: ToastOptions = {
  status: "error",
  text: "Die Aussprache konnte nicht geladen werden.",
  title: "Ton jeht grad nich",
};

// One <audio> for the whole page: a voice of the word and one of an example can never play together.
let audio: HTMLAudioElement | undefined;
const current = ref<string | null>(null);

const broken = (src: string | undefined, error: unknown, code?: number): void => {
  reportError(
    new Error(`[voice] playback failed: ${src} (code ${code ?? "none"})`, { cause: error }),
  );
  createToastNotify(SOUND_FAILED);
};

const player = (): HTMLAudioElement => {
  if (!audio) {
    audio = new Audio();
    audio.preload = "none"; // nothing is fetched before the first click
    audio.addEventListener("ended", () => (current.value = null));
    audio.addEventListener("error", () => {
      current.value = null;
      const code = audio?.error?.code;
      // MEDIA_ERR_ABORTED: the load was cut off by a newer click, not a broken file.
      if (code === 1) return;
      broken(audio?.currentSrc || audio?.src, audio?.error ?? undefined, code);
    });
  }
  return audio;
};

// Playing is tracked per button, not per file: two buttons may point at the same file.
let buttons = 0;
export const newVoiceKey = (): string => `voice-${++buttons}`;

export const isVoicePlaying = (key: string): boolean => current.value === key;

/** `word`: the word id (pulse + event name), a slug where there is no id (search lists: event name only), undefined for drafts. */
export const toggleVoice = async (
  key: string,
  src: string,
  word?: number | string,
): Promise<void> => {
  const el = player();
  if (current.value === key) {
    el.pause();
    current.value = null;
    return;
  }
  el.src = src;
  current.value = key;
  // Before play(): a blocked autoplay still was a click on play.
  trackEvent("Word", "Audio played", String(word ?? key));
  try {
    await el.play();
    if (typeof word === "number") reportWord(word, "audio");
  } catch (error) {
    // A newer click (or the error event) may already have taken over.
    if (current.value === key) current.value = null;
    const name = error instanceof DOMException ? error.name : "";
    // AbortError: interrupted by a newer click. NotSupportedError: the error event reports the broken file.
    if (name === "AbortError" || name === "NotSupportedError") return;
    broken(src, error, el.error?.code);
  }
};

/** Payload rows to one url per voice. */
export const voiceSources = (rows: AudioRow[] = []): { m?: string; w?: string } => ({
  m: rows.find((r) => r.gender === "male")?.audio.url,
  w: rows.find((r) => r.gender === "female")?.audio.url,
});
