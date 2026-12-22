<template>
  <section ref="section" class="section" aria-labelledby="settings-remembered">
    <h2 id="settings-remembered" tabindex="-1">Was dieser Browser sich merkt</h2>
    <p v-if="!canStore" class="note">Gerade kann dieser Browser nichts speichern.</p>
    <div v-else>
      <ul class="rows" role="list">
        <template v-for="key in AREA_KEYS" :key="key">
          <AppSettingsProfile
            v-if="key === 'profile'"
            :data-area="key"
            :profile="profile"
            :save="save"
            @forget="remove([key], AREA_TITLES[key])"
          />
          <li v-else-if="present[key]" :data-area="key" tabindex="-1">
            <div>
              <p class="title">{{ AREA_TITLES[key] }}</p>
              <p class="note">{{ texts[key] }}</p>
            </div>
            <button
              type="button"
              class="c-textlink"
              data-forget
              :aria-label="`${AREA_TITLES[key]} löschen`"
              @click="remove([key], AREA_TITLES[key])"
            >
              Löschen
            </button>
          </li>
        </template>
      </ul>
      <p v-if="!hasOthers" class="note nothing">
        Sonst ist hier gerade nichts gemerkt. Dein Suchverlauf oder dein Spielstand erscheint,
        sobald es ihn gibt.
      </p>
      <div v-if="hasOthers || present.profile" class="all">
        <button
          type="button"
          class="c-button"
          data-variant="outline center-icon"
          @click="remove(AREA_KEYS, 'Alles davon')"
        >
          Alles davon löschen
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { VorschlagProfile } from "@lib/vorschlag/form.ts";

import AppSettingsProfile from "@components/AppSettingsProfile.vue";
import {
  AREA_KEYS,
  AREA_TITLES,
  type AreaKey,
  queueLabel,
  termsLabel,
  useRememberedData,
} from "@composables/useRememberedData.ts";
import { computed, nextTick, useTemplateRef } from "vue";

const section = useTemplateRef<HTMLElement>("section");

const { canStore, forget, present, profile, queue, saveDetails, terms } = useRememberedData(
  async (key) => {
    await nextTick();
    // Gone when the visitor left the page meanwhile.
    section.value?.querySelector<HTMLElement>(`[data-area="${key}"]`)?.focus();
  },
);

const hasOthers = computed(() => AREA_KEYS.some((key) => key !== "profile" && present.value[key]));
const texts = computed<Record<Exclude<AreaKey, "profile">, string>>(() => ({
  feedback: "Bezirk, Herkunft und Altersgruppe aus den Umfragen",
  game: "Bestwert, Statistik und Name aus „Berliner oder nich?“. Die Rangliste bleibt, und dein Name dort auch.",
  history: `Deine letzten Suchen: ${termsLabel(terms.value)}`,
  queue: queueLabel(queue.value),
}));

const forgetButtons = () => [
  ...(section.value?.querySelectorAll<HTMLElement>("[data-forget]") ?? []),
];

async function remove(keys: readonly AreaKey[], title: string): Promise<void> {
  // By row, not by focus: Safari does not focus a clicked button.
  const index = forgetButtons().findIndex(
    (b) => keys.length === 1 && b.closest<HTMLElement>("[data-area]")?.dataset.area === keys[0],
  );
  if (!(await forget(keys, title))) return;
  await nextTick();
  // The next row moved up into the place of the deleted one.
  (forgetButtons()[index] ?? section.value?.querySelector("h2"))?.focus();
}

/** Both fields empty means the same as „Löschen“. */
async function save(next: VorschlagProfile): Promise<boolean> {
  if (next.name || next.email) return saveDetails(next);
  return !present.value.profile || forget(["profile"], AREA_TITLES.profile);
}
</script>
