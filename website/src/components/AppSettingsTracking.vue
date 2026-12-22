<template>
  <section class="section" aria-labelledby="settings-tracking">
    <h2 id="settings-tracking">Besuche zählen</h2>
    <ul class="rows" role="list">
      <li>
        <div>
          <label class="label" for="settings-track-visits">
            <span id="settings-track-title" class="title">Meinen Besuch mitzählen</span>
            <span id="settings-track-state" class="note" aria-live="polite">{{ state }}</span>
          </label>
          <p class="note">
            <template v-if="tracked">Ohne Cookies, auf meinem eigenen Server. </template>Mehr dazu
            im <a class="c-textlink" data-variant="inline" href="/datenschutz">Datenschutz</a>.
          </p>
        </div>
        <input
          id="settings-track-visits"
          class="c-input c-input--checkbox c-switch"
          data-size="lg"
          type="checkbox"
          role="switch"
          aria-labelledby="settings-track-title"
          aria-describedby="settings-track-state"
          :checked="tracked"
          @change="onChange"
        />
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { isTracked, setTracked, TEXTS } from "@utils/matomoOptOut.ts";
import { useEventListener } from "@vueuse/core";
import { computed, ref } from "vue";

const tracked = ref(isTracked());
const failed = ref(false);

const state = computed(() => {
  if (failed.value) return TEXTS.failed.join("");
  return tracked.value
    ? TEXTS.on.join("")
    : `${TEXTS.off.join("")} Das merkt sich dein Browser mit einem Cookie.`;
});

function onChange(event: Event): void {
  const box = event.target as HTMLInputElement;
  failed.value = !setTracked(box.checked);
  tracked.value = isTracked();
  box.checked = tracked.value; // jumps back when the browser kept nothing
}

// Switched on /datenschutz in another tab meanwhile: cookies fire no storage event.
const read = () => {
  tracked.value = isTracked();
};
useEventListener(window, "pageshow", read);
useEventListener(document, "visibilitychange", read);
</script>
