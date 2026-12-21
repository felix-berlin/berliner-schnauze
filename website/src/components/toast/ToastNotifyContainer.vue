<template>
  <!-- One manual popover, open for the whole page: its two live regions must already be in the
       accessibility tree before the first toast is written into them (SPEC F). -->
  <section
    ref="root"
    popover="manual"
    class="c-toast-container"
    :data-variant="isDesktop ? 'desktop' : 'mobile'"
    :data-state="expanded ? 'expanded' : undefined"
    aria-label="Benachrichtigungen"
    @keydown.esc="closeNewest"
  >
    <button
      v-if="hidden > 0"
      type="button"
      class="more"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      + <span class="count">{{ hidden }}</span>
      {{ hidden === 1 ? "weitere Meldung" : "weitere Meldungen" }}
    </button>

    <!-- SPEC D: one stack in the order the toasts came, newest at the bottom, whatever their status. -->
    <TransitionGroup tag="div" name="toast" class="stack" @before-leave="pinLeaving">
      <ToastNotify
        v-for="toast in shown"
        :key="toast.key"
        :toast="toast"
        :data-key="toast.key"
        @close="close(toast.key)"
      />
    </TransitionGroup>

    <!-- SPEC F: the announcements, apart from the stack so the order never depends on them. A
         replacement (new rev) is a new node, so it is announced again; hidden toasts count too. -->
    <div
      v-for="region in REGIONS"
      :key="region"
      class="u-sr-only"
      :aria-live="region"
      :data-region="region"
    >
      <p v-for="toast in announcedIn(region)" :key="`${toast.key}:${toast.rev}`">
        {{ toast.title }}<template v-if="toast.text">. {{ toast.text }}</template>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import ToastNotify from "@components/toast/ToastNotify.vue";
import { useStore } from "@nanostores/vue";
import {
  $toastNotify,
  autoCloses,
  liveRegion,
  removeToast,
  splitStack,
  STACK_LIMIT,
} from "@stores/toastNotify.ts";
import { useMediaQuery, useMounted } from "@vueuse/core";
import { computed, nextTick, onMounted, ref, watch } from "vue";

const REGIONS = ["polite", "assertive"] as const;

const stored = useStore($toastNotify);
// Breakpoint "word" (808px, styles/variables/_layout.scss): below it only the newest toast shows.
// Server HTML and the hydrating render both say "mobile"; the real width applies after mount.
const wide = useMediaQuery("(width >= 50.5rem)");
const mounted = useMounted();
// A toast pushed before this island hydrates (the browser support check) is not in the server HTML:
// the store shows only after mount, or hydration mismatches and the stack is rendered anew.
const toasts = computed(() => (mounted.value ? stored.value : []));
const isDesktop = computed(() => mounted.value && wide.value);
const expanded = ref(false);
const root = ref<HTMLElement | null>(null);

const limit = computed(() => (isDesktop.value ? STACK_LIMIT.desktop : STACK_LIMIT.mobile));
const stack = computed(() => splitStack(toasts.value, limit.value));
const hidden = computed(() => stack.value.hidden);
const shown = computed(() => (expanded.value ? toasts.value : stack.value.shown));
const announcedIn = (region: (typeof REGIONS)[number]) =>
  toasts.value.filter((t) => liveRegion(t.status) === region);

// A success toast pushed behind "+ n" never shows its 4 s: it would wait there forever. It is only
// a confirmation, so it goes (SPEC E: success closes by itself). Not before mount: the server
// render counts as mobile and would drop toasts the desktop stack still shows.
const hiddenAutoClosing = computed(() =>
  mounted.value && !expanded.value
    ? toasts.value.slice(0, stack.value.hidden).filter((t) => autoCloses(t))
    : [],
);
watch(hiddenAutoClosing, (gone) => gone.forEach((t) => removeToast(t.key)));

// Nothing left behind "+ n": the next older toast must not open the list by itself.
watch(hidden, (n) => {
  if (n === 0) expanded.value = false;
});

onMounted(() => {
  try {
    root.value?.showPopover();
  } catch (err) {
    console.error("[ToastNotifyContainer] showPopover() failed:", err);
  }
});

// A toast that held the focus is gone: hand it to the newest remaining one instead of <body>.
const close = async (key: string): Promise<void> => {
  const hadFocus = root.value
    ?.querySelector(`[data-key="${key}"]`)
    ?.contains(document.activeElement);
  removeToast(key);
  if (!hadFocus) return;
  await nextTick();
  // By key, not by DOM position: the closed toast may still be in the DOM, fading out.
  const next = shown.value.at(-1);
  if (!next) return;
  root.value?.querySelector<HTMLElement>(`[data-key="${next.key}"] button`)?.focus();
};

// SPEC E: Escape closes the newest toast while the focus is in a toast.
const closeNewest = (event: KeyboardEvent): void => {
  if (!(event.target as Element).closest("[data-key]")) return;
  const newest = shown.value.at(-1);
  if (newest) void close(newest.key);
};

// The leaving toast leaves the flow so the others can slide into place (FLIP).
const pinLeaving = (el: Element): void => {
  const node = el as HTMLElement;
  const { top, left, width } = node.getBoundingClientRect();
  const parent = node.parentElement?.getBoundingClientRect() ?? { left: 0, top: 0 };
  node.style.top = `${top - parent.top}px`;
  node.style.left = `${left - parent.left}px`;
  node.style.width = `${width}px`;
};
</script>

<style lang="scss">
@use "@styles/components/toast-container";
</style>
