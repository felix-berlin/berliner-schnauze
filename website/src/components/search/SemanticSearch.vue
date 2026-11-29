<template>
  <!-- The live region stands from mount on; the block inside changes (SPEC §8.3, design doc A11y). -->
  <div ref="root" class="c-semantic-search" aria-live="polite">
    <section v-if="mode !== 'aus'" class="block" aria-labelledby="ki-title">
      <div class="head">
        <span class="icon"><IconSparkles aria-hidden="true" /></span>
        <div>
          <h2 id="ki-title">{{ copy[0] }}</h2>
          <p>{{ copy[1] }}</p>
        </div>
      </div>

      <div v-if="mode === 'angebot' || mode === 'laden'" class="actions">
        <button type="button" class="action" @click="mode === 'angebot' ? start() : run()">
          <IconSparkles aria-hidden="true" />
          {{ mode === "angebot" ? "Nach Bedeutung suchen" : "Modell laden und suchen" }}
        </button>
        <button type="button" class="textlink" @click="dismiss">
          {{ mode === "angebot" ? "Nee, danke" : "Nee, lieber nich" }}
        </button>
        <span class="private">
          <IconLock aria-hidden="true" />Läuft lokal in deinem Browser. Deine Suche verlässt dein
          Gerät nicht.
        </span>
      </div>

      <template v-else-if="mode === 'laeuft'">
        <progress class="progress" max="1" :value="progress ?? undefined" :aria-label="step" />
        <p ref="status" class="status" tabindex="-1">
          {{ step }}
          <button type="button" class="textlink" @click="cancel">Abbrechen</button>
        </p>
      </template>

      <div v-else-if="mode === 'fehler'" class="actions">
        <button type="button" class="action" @click="run">Nochmal versuchen</button>
        <button type="button" class="textlink" @click="mode = 'aus'">Schließen</button>
      </div>

      <template v-else-if="mode === 'fertig'">
        <div id="ki-treffer" class="list" role="listbox" aria-label="KI-Vorschläge">
          <HitRow
            v-for="e in hits"
            :id="`ki-${e.slug}`"
            :key="e.slug"
            :hit="{ entry: e, tier: 3 }"
            :q="state.q"
            :active="e.slug === activeSlug"
            :wotd="e.slug === wotd"
            :trend-rank="trendRanks.get(e.slug)"
            :scope="state"
          />
        </div>
        <div class="foot">
          <span class="private">
            <IconLock aria-hidden="true" />Von Chrome-KI lokal sortiert. Kann danebenliegen.
          </span>
          <span class="ask">Hat’s jepasst?</span>
          <button
            v-for="v in ['ja', 'nee'] as const"
            :key="v"
            type="button"
            class="feedback"
            :aria-pressed="fb === v ? 'true' : 'false'"
            @click="feedback(v)"
          >
            <IconUp v-if="v === 'ja'" aria-hidden="true" />
            <IconDown v-else aria-hidden="true" />
            {{ v === "ja" ? "Ja" : "Nee" }}
          </button>
        </div>
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { SearchState } from "@lib/search/state";
import type { SearchEntry } from "@lib/search/types";

import { useSemanticSearch } from "@composables/useSemanticSearch";
import { type Availability } from "@lib/search/semantic";
import { computed, defineAsyncComponent, nextTick, useTemplateRef, watch } from "vue";

import HitRow from "./HitRow.vue";

const props = defineProps<{
  availability: Exclude<Availability, "unavailable">;
  state: SearchState;
  /** The 40 filtered candidates for a state (`semanticCandidates`). */
  find: (s: SearchState) => Promise<SearchEntry[]>;
  trendRanks: Map<string, number>;
  wotd?: string;
  /** The option the field's ↑/↓ points at. */
  activeSlug?: string;
}>();
/** The focused button vanished and there is no status line: the field takes focus. */
const emit = defineEmits<{ refocus: [] }>();

const IconSparkles = defineAsyncComponent(() => import("virtual:icons/lucide/sparkles"));
const IconLock = defineAsyncComponent(() => import("virtual:icons/lucide/lock"));
const IconUp = defineAsyncComponent(() => import("virtual:icons/lucide/thumbs-up"));
const IconDown = defineAsyncComponent(() => import("virtual:icons/lucide/thumbs-down"));

const { cancel, dismiss, fb, feedback, hits, mode, progress, run, start, step, warm } =
  useSemanticSearch(props);

const copy = computed((): [string, string] => {
  const n = hits.value.length;
  switch (mode.value) {
    case "angebot":
      return [
        "Dit klingt nach ’ner Beschreibung",
        `Die Bedeutungssuche findet Wörter, die zu „${props.state.q}“ passen, ooch wenn keen Stichwort übereinstimmt.`,
      ];
    case "laden":
      return [
        "Einmal dit KI-Modell laden?",
        "Chrome braucht dafür einmalig sein eingebautes KI-Modell (mehrere GB, kommt von Google). Danach läuft die Bedeutungssuche ooch offline.",
      ];
    case "laeuft":
      return [
        "Ick such nach Bedeutung …",
        "Die Chrome-KI vergleicht deine Beschreibung mit den Bedeutungen im Wörterbuch.",
      ];
    case "fertig":
      return [
        // TODO(suche): SPEC §8.3 says „{n} Wörter“; singular „1 Wort“ is a deviation to confirm.
        `Passt vielleicht: ${n} ${n === 1 ? "Wort" : "Wörter"} nach Bedeutung`,
        "Sortiert nach Bedeutung, nicht nach Stichwort. Die Stichworttreffer stehen darunter.",
      ];
    case "fehler":
      return [
        "Hat nich jeklappt",
        "Die Chrome-KI hat jerade keene Antwort jegeben. Die Stichworttreffer unten sind trotzdem da.",
      ];
    default:
      return [
        "Nüscht Passendet jefunden",
        "Ooch nach Bedeutung passt keen Wort so richtig. Magste et anders beschreiben?",
      ];
  }
});

// A vanished button (Abbrechen, Modell laden und suchen) hands focus on instead of dropping it to <body>.
const root = useTemplateRef("root");
const status = useTemplateRef("status");
watch(mode, async () => {
  if (!root.value?.contains(document.activeElement)) return;
  await nextTick();
  if (document.activeElement !== document.body) return;
  if (status.value) status.value.focus();
  else emit("refocus");
});

const pressed = computed(() => mode.value === "laeuft" || mode.value === "fertig");
defineExpose({ hits, pressed, start, warm });
</script>

<style lang="scss">
@use "@styles/components/semantic-search";
</style>
