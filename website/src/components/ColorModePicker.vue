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
          @change="chooseDarkMode(m.value, source)"
        />
        <component :is="m.icon" aria-hidden="true" />
        <span>{{ m.label }}</span>
      </label>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { useStore } from "@nanostores/vue";
import { $isDarkMode, chooseDarkMode } from "@stores/darkMode.ts";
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

// Not useId(): every island is its own Vue app, so the ids of two islands would collide ("v-0" in both).
const name = `color-mode-${source.toLowerCase().replaceAll(" ", "-")}`;
const isDarkMode = useStore($isDarkMode);
</script>

<style lang="scss">
@use "@styles/components/color-mode-picker";
</style>
