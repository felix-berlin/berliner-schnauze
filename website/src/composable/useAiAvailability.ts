import type { Availability } from "@lib/search/semantic";

import { reportError } from "@utils/reportError.ts";
import { useEventListener } from "@vueuse/core";
import { onMounted, ref } from "vue";

type Options = {
  /** The newest probe wins (a slower older one is dropped). Off: every probe writes its result. */
  guard?: boolean;
  /** Runs after a probe that found the model `available`. */
  onAvailable?: () => void;
};

/**
 * Chrome's on-device model: probed on mount and when the page comes back from the bfcache (the model may be
 * downloaded or gone by then). `LanguageModel` is checked before anything of it is imported, so other browsers load
 * no KI chunk. A failed probe keeps the last known state (reported only online); only a definitive „unavailable“
 * clears it.
 */
export function useAiAvailability({ guard = false, onAvailable }: Options = {}) {
  const ai = ref<Exclude<Availability, "unavailable">>();
  let probeId = 0;

  async function detect() {
    if (!("LanguageModel" in self)) return;
    const id = ++probeId;
    try {
      const { detectAvailability } = await import("@lib/search/semantic");
      const a = await detectAvailability();
      if (guard && id !== probeId) return;
      ai.value = a === "unavailable" ? undefined : a;
      if (a === "available") onAvailable?.();
    } catch (error) {
      if (navigator.onLine) reportError(error); // offline is expected, not a bug
    }
  }

  onMounted(detect);
  useEventListener("pageshow", (e: PageTransitionEvent) => e.persisted && void detect());

  return { ai, detect };
}
