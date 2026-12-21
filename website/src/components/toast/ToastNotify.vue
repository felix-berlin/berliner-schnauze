<template>
  <div
    class="c-toast-notify"
    :data-variant="variant"
    :style="toast.transitionName ? { viewTransitionName: toast.transitionName } : undefined"
    :data-state="paused ? 'paused' : undefined"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
    @focusin="focused = true"
    @focusout="onFocusOut"
  >
    <span class="icon">
      <Component :is="icon" :width="20" :height="20" aria-hidden="true" />
    </span>

    <div class="content">
      <p class="title">{{ toast.title }}</p>
      <p v-if="toast.text" class="text">{{ toast.text }}</p>

      <div v-if="toast.actions?.length" class="actions">
        <button
          v-for="action in toast.actions"
          :key="action.label"
          type="button"
          class="action"
          :data-variant="action.secondary ? 'secondary' : undefined"
          @click="run(action)"
        >
          {{ action.label }}
        </button>
      </div>
    </div>

    <button
      v-if="!hasSecondary"
      type="button"
      class="close"
      aria-label="Schließen"
      @click="emit('close')"
    >
      <Close :width="16" :height="16" aria-hidden="true" />
    </button>

    <span v-if="closesItself" :key="toast.rev" class="timeline" aria-hidden="true" />
  </div>
</template>

<script setup lang="ts">
import type { Toast, ToastAction } from "@stores/toastNotify.ts";

import { autoCloses } from "@stores/toastNotify.ts";
import { usePreferredReducedMotion, useTimeoutFn } from "@vueuse/core";
import { computed, defineAsyncComponent, onMounted, ref, watch } from "vue";

const { toast } = defineProps<{ toast: Toast }>();
const emit = defineEmits<{ close: [] }>();

const Close = defineAsyncComponent(() => import("virtual:icons/lucide/x"));

const ICONS = {
  error: defineAsyncComponent(() => import("virtual:icons/lucide/circle-x")),
  info: defineAsyncComponent(() => import("virtual:icons/lucide/info")),
  offline: defineAsyncComponent(() => import("virtual:icons/lucide/wifi-off")),
  online: defineAsyncComponent(() => import("virtual:icons/lucide/wifi")),
  success: defineAsyncComponent(() => import("virtual:icons/lucide/circle-check")),
  update: defineAsyncComponent(() => import("virtual:icons/lucide/rotate-cw")),
  warning: defineAsyncComponent(() => import("virtual:icons/lucide/triangle-alert")),
};

const icon = computed(() => ICONS[toast.icon ?? toast.status]);
const hasSecondary = computed(() => toast.actions?.some((a) => a.secondary) ?? false);
const closesItself = computed(() => autoCloses(toast));
// "title-only": a toast without text and actions centres its title on the icon.
const variant = computed(() =>
  toast.text || toast.actions?.length ? toast.status : `${toast.status} title-only`,
);

// SPEC E: 4 s with the timeline, 6 s without it under reduced motion (the timeline is hidden there).
const reducedMotion = usePreferredReducedMotion();
const lifetime = () => (reducedMotion.value === "reduce" ? 6000 : 4000);

// Paused while the pointer is on it OR the focus is in it: leaving one must not restart the clock.
const hovered = ref(false);
const focused = ref(false);
const paused = computed(() => hovered.value || focused.value);
let remaining = 0;
let startedAt = 0;

const { start, stop } = useTimeoutFn(
  () => emit("close"),
  () => remaining,
  { immediate: false },
);

const begin = (): void => {
  if (!closesItself.value || paused.value) return;
  startedAt = Date.now();
  start();
};

const halt = (): void => {
  if (startedAt === 0) return;
  stop();
  remaining = Math.max(0, remaining - (Date.now() - startedAt));
  startedAt = 0;
};

watch(paused, (isPaused) => (isPaused ? halt() : begin()));

// Focus moving between the toast's own buttons is no leave.
const onFocusOut = (event: FocusEvent): void => {
  const next = event.relatedTarget as Node | null;
  if (next && (event.currentTarget as HTMLElement).contains(next)) return;
  focused.value = false;
};

const restart = (): void => {
  stop();
  startedAt = 0;
  remaining = lifetime();
  begin();
};

onMounted(restart);
// Replaced in place (same id): the replacement gets its full time.
watch(() => toast.rev, restart);

// Close first: an action may show a new toast with the same id (retry -> "Moment noch"), which must
// not be the one this close removes.
const run = (action: ToastAction): void => {
  emit("close");
  action.onClick();
};
</script>

<style lang="scss">
@use "@styles/components/toast-notify";
</style>
