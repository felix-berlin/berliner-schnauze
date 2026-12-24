<template>
  <div v-bind="$attrs" class="c-dropdown-popover" :data-variant="variant">
    <span ref="triggerEl" class="trigger" data-slot :style="`anchor-name: --${panelId}`">
      <slot :trigger-props="triggerProps" />
    </span>

    <div
      ref="panel"
      :id="panelId"
      popover="auto"
      class="panel"
      :style="panelStyle"
      @beforetoggle="onBeforeToggle"
      @toggle="onToggle"
    >
      <div v-if="hasContent" class="content" data-slot><slot name="panel" /></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";

export type DropdownPopoverProps = {
  /** Unique identifier for this instance, e.g. "main-menu" or `word-options-${slug}`.
   * Must be unique across every DropdownPopover rendered on a page — each Astro
   * island mounts its own Vue app, so a generated id (e.g. useId()) is NOT
   * guaranteed unique across islands, only within one. */
  name: string;
  placement?: "bottom-start" | "bottom-end" | "top-end";
  /** bare: the slot draws its own sheet; nav: main menu. */
  theme: "bare" | "nav";
};

const { name, placement = "bottom-start", theme } = defineProps<DropdownPopoverProps>();

const variant = computed(() => `${placement} ${theme}`);

const emit = defineEmits<{ toggle: [open: boolean] }>();

defineOptions({ inheritAttrs: false });

const panelId = `dropdown-${name}`;

const triggerEl = ref<HTMLElement | null>(null);
const panel = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const hasContent = ref(false); // lags isOpen by close-animation duration so content stays during fade-out

const triggerProps = computed(() => ({
  "aria-controls": panelId,
  "aria-expanded": isOpen.value,
  "aria-haspopup": true,
  popovertarget: panelId,
}));

const panelStyle = computed(() => ({
  "position-anchor": `var(--dropdown-popover-anchor, --${panelId})`,
}));

const FOCUSABLE =
  'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

const focusTrigger = (): void => {
  const focusable = triggerEl.value?.querySelector<HTMLElement>(FOCUSABLE);
  (focusable ?? triggerEl.value)?.focus({ preventScroll: true });
};

// Synchronous, so the panel content exists right after showPopover() (the toggle event comes a task later).
const onBeforeToggle = (event: ToggleEvent): void => {
  if (event.newState === "open") hasContent.value = true;
};

const onToggle = (event: ToggleEvent): void => {
  isOpen.value = event.newState === "open";
  emit("toggle", isOpen.value);
  if (isOpen.value) {
    hasContent.value = true;
    return;
  }
  setTimeout(() => {
    if (!isOpen.value) hasContent.value = false;
  }, 150);
  // Only rescue focus stranded in the closed panel. A click outside leaves focus on <body>:
  // pulling it back to this trigger scrolled the page, so the next click missed its target.
  if (panel.value?.contains(document.activeElement)) focusTrigger();
};

const open = (): void => panel.value?.showPopover();

/** Close without pulling focus to the trigger: something else has just taken it. */
const hide = (): void => panel.value?.hidePopover();

const close = (): void => {
  hide();
  focusTrigger();
};

defineExpose({ close, hide, open });
</script>

<style lang="scss">
@use "@styles/components/dropdown-popover";
</style>
