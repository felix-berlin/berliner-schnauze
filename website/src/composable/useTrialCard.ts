import { computed, nextTick, onBeforeUnmount, ref, type Ref } from "vue";

const FLY_MS = 450; // the teaser card's fly-out (docs/design/startseite-v20); the game start just waits it out
const SWIPE_PX = 60;

/** A trial card outside a run (start page teaser, game start): it never calls the BON API. */
export function useTrialCard(onGive?: (yes: boolean) => void) {
  /** true = „Ja“, false = „Nee“, null = not answered yet. */
  const answer: Ref<boolean | null> = ref(null);
  const shown = ref(false);
  const answered = computed(() => answer.value !== null);
  let swipeStart: number | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  onBeforeUnmount(() => clearTimeout(timer));

  const show = async (after: () => void) => {
    shown.value = true;
    await nextTick();
    after();
  };

  function give(yes: boolean, after: () => void = () => {}) {
    if (answer.value !== null) return;
    onGive?.(yes);
    answer.value = yes;
    // Without motion the transition never runs, so the result follows at once.
    const motion = window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches;
    if (motion) timer = setTimeout(() => show(after), FLY_MS);
    else void show(after);
  }

  function reset() {
    clearTimeout(timer);
    answer.value = null;
    shown.value = false;
  }

  /** ← = Nee, → = Ja. */
  function onKey(e: KeyboardEvent, after?: () => void) {
    if (answer.value !== null || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    give(e.key === "ArrowRight", after);
  }

  const onPointerDown = (e: PointerEvent) => (swipeStart = e.clientX);
  const onPointerCancel = () => (swipeStart = null);
  function onPointerUp(e: PointerEvent, after?: () => void) {
    const dx = swipeStart === null ? 0 : e.clientX - swipeStart;
    swipeStart = null;
    if (Math.abs(dx) >= SWIPE_PX) give(dx > 0, after);
  }

  return {
    answer,
    answered,
    give,
    onKey,
    onPointerCancel,
    onPointerDown,
    onPointerUp,
    reset,
    shown,
  };
}
