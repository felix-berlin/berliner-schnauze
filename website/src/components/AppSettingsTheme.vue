<template>
  <section class="section" aria-labelledby="settings-look">
    <h2 id="settings-look">Aussehen</h2>
    <fieldset class="looks">
      <legend class="u-sr-only">Aussehen wählen</legend>
      <label v-for="look in LOOKS" :key="look.label" class="look">
        <span class="preview" aria-hidden="true">
          <span v-for="theme in look.themes" :key="theme" class="page" :data-theme="theme">
            <span class="word">Stulle</span>
            <span class="line" />
            <span class="line" />
            <span class="button" />
          </span>
        </span>
        <span class="name">
          <input
            type="radio"
            name="settings-look"
            :checked="isDarkMode === look.value"
            @change="choose(look.value)"
          />
          {{ look.label }}
        </span>
      </label>
    </fieldset>
  </section>
</template>

<script setup lang="ts">
import { useStore } from "@nanostores/vue";
import { $isDarkMode, type DarkMode, setDarkMode } from "@stores/darkMode.ts";
import { trackEvent } from "@utils/analytics";

const LOOKS = [
  { label: "Hell", themes: ["light"], value: false },
  { label: "Dunkel", themes: ["dark"], value: true },
  { label: "Wie mein Gerät", themes: ["light", "dark"], value: null },
] as const;

const isDarkMode = useStore($isDarkMode);

function choose(value: DarkMode): void {
  setDarkMode(value);
  // The same event as the picker in the menu (ColorModePicker.vue).
  const mode = value === null ? "System" : value ? "Dark Mode" : "Light Mode";
  trackEvent("Color Mode", mode, "Settings");
}
</script>
