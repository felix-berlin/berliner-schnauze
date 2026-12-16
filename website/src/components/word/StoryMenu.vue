<template>
  <DropdownPopover
    ref="popover"
    :name="`story-${storyId}`"
    placement="bottom-end"
    theme="bare"
    @toggle="onToggle"
  >
    <template #default="{ triggerProps }">
      <button
        v-bind="triggerProps"
        aria-haspopup="menu"
        aria-label="Mehr zu dieser Jeschichte"
        class="c-story-menu-trigger"
        type="button"
        @click="onTriggerClick"
        @keydown="onTriggerKey"
      >
        <Ellipsis aria-hidden="true" height="20" width="20" />
      </button>
    </template>
    <template #panel>
      <div
        ref="menu"
        aria-label="Mehr zu dieser Jeschichte"
        class="c-story-menu"
        role="menu"
        @keydown="(e) => onMenuKeydown(e, menu, close)"
      >
        <button class="item" role="menuitem" tabindex="-1" type="button" @click="pick('copy')">
          <LinkIcon aria-hidden="true" height="18" width="18" />
          Link kopieren
        </button>
        <button
          :aria-disabled="reported || undefined"
          class="item"
          role="menuitem"
          tabindex="-1"
          type="button"
          @click="reported || pick('report')"
        >
          <Flag aria-hidden="true" height="18" width="18" />
          {{ reported ? "Jemeldet" : "Melden" }}
        </button>
      </div>
    </template>
  </DropdownPopover>
</template>

<script setup lang="ts">
import DropdownPopover from "@components/DropdownPopover.vue";
import { menuItems, onMenuKeydown } from "@composables/useMenuKeys.ts";
import { trackEvent } from "@utils/analytics";
import Ellipsis from "virtual:icons/lucide/ellipsis";
import Flag from "virtual:icons/lucide/flag";
import LinkIcon from "virtual:icons/lucide/link";
import { nextTick, useTemplateRef } from "vue";

defineProps<{
  /** This device already reported the story: the item reads "Jemeldet" and does nothing. */
  reported: boolean;
  /** Unique within the page (also names the popover). */
  storyId: string;
}>();

const emit = defineEmits<{ copy: []; report: [] }>();

const popover = useTemplateRef<InstanceType<typeof DropdownPopover>>("popover");
const menu = useTemplateRef<HTMLElement>("menu");

// DropdownPopover owns open state, light dismiss, Esc and the focus return; this adds the menu keys (like WordActions).
let enterAt: "first" | "last" | null = null;

const close = (): void => popover.value?.close();

const pick = (action: "copy" | "report"): void => {
  close();
  if (action === "copy") {
    trackEvent("Word", "Story copied", "");
    emit("copy");
  } else emit("report");
};

// The items exist only once the toggle event arrived.
const onToggle = async (open: boolean): Promise<void> => {
  const at = enterAt;
  enterAt = null;
  if (!open || !at) return;
  await nextTick();
  const list = menuItems(menu.value);
  (at === "first" ? list[0] : list.at(-1))?.focus();
};

// Enter and Space click with detail 0 and enter the menu; a pointer click leaves the focus on the button.
const onTriggerClick = (event: MouseEvent): void => {
  if (event.detail === 0) enterAt = "first";
};

const onTriggerKey = (event: KeyboardEvent): void => {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  enterAt = event.key === "ArrowDown" ? "first" : "last";
  popover.value?.open();
};
</script>

<style lang="scss">
@use "@styles/components/story-menu";
@use "@styles/components/story-menu-trigger";
</style>
