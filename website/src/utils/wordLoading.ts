import { reportError } from "@utils/reportError";

// Loading placeholder of the word page (skeleton v1 SPEC §6): the pages are server-rendered, so it only exists for
// client navigation (ClientRouter). The layer is added after SKELETON_DELAY_MS, so a quick or cached load never
// shows one. Once shown, it stays at least SKELETON_MIN_VISIBLE_MS, also across the swap.
export const SKELETON_DELAY_MS = 250;
export const SKELETON_MIN_VISIBLE_MS = 300;
// A layer that nothing removes (a hanging request, an aborted navigation) must not cover the page for good.
export const SKELETON_MAX_VISIBLE_MS = 10_000;

// Vue and the placeholder markup load on the first navigation to a word, not with every page.
const load = () => Promise.all([import("vue"), import("@components/word/WordSkeleton.vue")]);

let teardown: (() => void) | undefined;

interface Layer {
  el: HTMLElement;
  unmount: () => void;
}

/** Registers the listeners once: a second call replaces the first. Returns the cleanup. */
export const initWordLoading = (): (() => void) => {
  teardown?.();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let leave: ReturnType<typeof setTimeout> | undefined;
  let shown: Layer | undefined;
  let shownAt = 0;
  let navigation = 0; // a layer that finishes loading for an older navigation is dropped
  const remove = (layer: Layer | undefined): void => {
    try {
      layer?.unmount();
    } finally {
      layer?.el.remove();
    }
  };
  const clear = (): void => {
    navigation += 1;
    clearTimeout(timer);
    clearTimeout(leave);
    remove(shown);
    shown = undefined;
    shownAt = 0;
  };
  const onBefore = (event: Event & { formData?: unknown; to?: URL }): void => {
    clear();
    if (event.formData || !event.to?.pathname.startsWith("/wort/")) return;
    const mine = navigation;
    // The placeholder is an enhancement: a chunk that fails to load (offline, stale hash after a deploy) means no
    // layer, reported once, never an unhandled rejection.
    const ready = load().catch((error: unknown) => {
      reportError(error, "Word loading placeholder failed to load");
      return undefined;
    });
    timer = setTimeout(() => {
      // The layer covers the page, so it waits for the delay itself (the markup sets --_delay to 0).
      void ready.then((modules) => {
        if (!modules || mine !== navigation) return;
        const [{ createApp }, { default: WordSkeleton }] = modules;
        const el = document.createElement("div");
        el.className = "c-word-skeleton-layer";
        const app = createApp(WordSkeleton);
        const layer: Layer = { el, unmount: () => app.unmount() };
        try {
          app.mount(el);
          document.body.append(el);
        } catch (error) {
          remove(layer);
          reportError(error, "Word loading placeholder failed to mount");
          return;
        }
        shown = layer;
        shownAt = Date.now();
        leave = setTimeout(clear, SKELETON_MAX_VISIBLE_MS);
      });
    }, SKELETON_DELAY_MS);
  };
  // The old page (and the layer with it) is gone after the swap. A layer that has been up for less than the minimum
  // moves into the new body and leaves when the minimum is over; a timer that came too late is stopped.
  const onSwap = (): void => {
    const left = SKELETON_MIN_VISIBLE_MS - (Date.now() - shownAt);
    if (shown && left > 0) {
      const layer = shown;
      document.body.append(layer.el);
      navigation += 1;
      clearTimeout(timer);
      clearTimeout(leave);
      leave = setTimeout(() => {
        remove(layer);
        if (shown === layer) shown = undefined;
      }, left);
      return;
    }
    clear();
  };
  document.addEventListener("astro:before-preparation", onBefore);
  document.addEventListener("astro:after-swap", onSwap);
  teardown = () => {
    clear();
    document.removeEventListener("astro:before-preparation", onBefore);
    document.removeEventListener("astro:after-swap", onSwap);
    teardown = undefined;
  };
  return teardown;
};
