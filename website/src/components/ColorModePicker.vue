<template>
  <fieldset class="c-color-mode-picker">
    <legend>Aussehen</legend>
    <div class="options">
      <label v-for="m in MODES" :key="m.label" class="option" :title="m.title ?? m.label">
        <input
          class="u-sr-only"
          type="radio"
          :name="name"
          :checked="isDarkMode === m.value"
          @change="applyDarkMode(m.value)"
        />
        <component :is="m.icon" aria-hidden="true" />
        <span>{{ m.label }}</span>
      </label>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { useStore } from "@nanostores/vue";
import { $isDarkMode, setDarkMode } from "@stores/darkMode.ts";
import { trackEvent } from "@utils/analytics";
import { defineAsyncComponent } from "vue";

const { source } = defineProps<{
  /** Analytics label, e.g. "Main Menu". */
  source: string;
}>();

const MODES = [
  {
    icon: defineAsyncComponent(() => import("virtual:icons/lucide/sun")),
    label: "Hell",
    value: false,
  },
  {
    icon: defineAsyncComponent(() => import("virtual:icons/lucide/moon")),
    label: "Dunkel",
    value: true,
  },
  {
    icon: defineAsyncComponent(() => import("virtual:icons/lucide/monitor")),
    label: "Gerät",
    title: "Wie mein Gerät",
    value: null,
  },
];

// One radio group per usage: menu and settings can both be on screen, and each Astro
// island is its own Vue app, so useId() would collide ("v-0" in both).
const name = `color-mode-${source.toLowerCase().replaceAll(" ", "-")}`;
const isDarkMode = useStore($isDarkMode);

function applyDarkMode(value: boolean | null): void {
  setDarkMode(value);
  trackEvent("Color Mode", value === null ? "System" : value ? "Dark Mode" : "Light Mode", source);
}
</script>

<style lang="scss">
@use "@styles/components/color-mode-picker";
</style>
