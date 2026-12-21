import type { ToastOptions } from "@stores/toastNotify.ts";

/**
 * Toast for a submit without a captcha token: stuck (script blocked, bad site key) or still running.
 * The forms on the word page show only its `text` inline. Shares the id of the send result, which
 * replaces it in place.
 */
export const captchaWaitToast = (failed: boolean): ToastOptions & { text: string } =>
  failed
    ? {
        id: "suggest-send",
        status: "error",
        text: "Die Prüfung, ob du ein Mensch bist, lädt nicht. Lade die Seite neu oder schalte den Blocker kurz aus.",
        title: "Prüfung klemmt",
      }
    : {
        id: "suggest-send",
        status: "info",
        text: "Die Prüfung, ob du ein Mensch bist, läuft noch. Schick den Vorschlag gleich noch einmal ab.",
        title: "Moment noch",
      };
