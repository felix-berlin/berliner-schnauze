<template>
  <div class="c-vorschlag-more">
    <p class="hint">Alles freiwillig. Was du weißt, spart mir Arbeit.</p>

    <VorschlagField
      id="vorschlag-spellings"
      label="Andere Schreibweisen"
      hint="Mehrere mit Komma trennen."
    >
      <template #default="{ describedby }">
        <input
          id="vorschlag-spellings"
          v-model="form.spellings"
          class="c-input"
          type="text"
          autocomplete="off"
          :aria-describedby="describedby"
        />
      </template>
    </VorschlagField>

    <VorschlagField id="vorschlag-origin" label="Herkunft oder Wissenswertes">
      <template #default="{ describedby }">
        <textarea
          id="vorschlag-origin"
          v-model="form.origin"
          class="c-textarea"
          rows="2"
          :maxlength="ORIGIN_MAX"
          :aria-describedby="describedby"
          placeholder="Woher kommt das Wort, wer sagt es, seit wann?"
        />
      </template>
    </VorschlagField>

    <VorschlagRows
      v-model="form.meanings"
      legend="Weitere Bedeutungen"
      add-label="Bedeutung hinzufügen"
      :max="ADDITIONAL_MEANING_MAX"
      :rows="ADDITIONAL_MEANINGS_MAX"
    />
    <VorschlagRows
      v-model="form.examples"
      legend="Weitere Beispielsätze"
      add-label="Beispiel hinzufügen"
      multiline
      :max="ADDITIONAL_EXAMPLE_MAX"
      :rows="ADDITIONAL_EXAMPLES_MAX"
    />

    <fieldset class="pills">
      <legend class="legend">Wortart</legend>
      <label v-for="type in WORD_TYPES" :key="type.key" class="pill">
        <input
          v-model="form.wordType"
          type="radio"
          name="vorschlag-wordtype"
          :value="type.key"
          @click="form.wordType === type.key && (form.wordType = '')"
        />
        <span>{{ type.label }}</span>
      </label>
    </fieldset>

    <div v-if="form.wordType === 'noun'" class="pair">
      <fieldset class="pills">
        <legend class="legend">Artikel</legend>
        <label v-for="article in SUGGESTED_ARTICLES" :key="article" class="pill">
          <input
            v-model="form.article"
            type="radio"
            name="vorschlag-article"
            :value="article"
            @click="form.article === article && (form.article = '')"
          />
          <span>{{ article }}</span>
        </label>
      </fieldset>
      <VorschlagField id="vorschlag-plural" label="Plural">
        <template #default="{ describedby }">
          <input
            id="vorschlag-plural"
            v-model="form.plural"
            class="c-input"
            type="text"
            autocomplete="off"
            :maxlength="PLURAL_MAX"
            :aria-describedby="describedby"
          />
        </template>
      </VorschlagField>
    </div>

    <fieldset class="pills">
      <legend class="legend">Themen</legend>
      <label v-for="thema in shownThemen" :key="thema.slug" class="pill">
        <input v-model="form.themen" type="checkbox" :value="thema.slug" />
        <span>{{ thema.name }}</span>
      </label>
      <p v-if="themenFailed" class="hint" role="status">
        Die Themen konnten nicht geladen werden.
        <button type="button" class="c-textlink" @click="loadThemen">Nochmal laden</button>
      </p>
      <button
        v-if="themen.length"
        type="button"
        class="c-textlink"
        :aria-expanded="allThemen"
        @click="allThemen = !allThemen"
      >
        <IconPlus v-if="!allThemen" aria-hidden="true" width="16" height="16" />{{
          allThemen ? "Weniger Themen" : "Weitere Themen"
        }}
      </button>
    </fieldset>
  </div>
</template>

<script lang="ts">
// The topics are the same for every open of the dialog on a page: fetched once, kept here.
let themenCache: { name: string; slug: string }[] = [];
</script>

<script setup lang="ts">
import VorschlagField from "@components/VorschlagField.vue";
import VorschlagRows from "@components/VorschlagRows.vue";
import { type VorschlagForm, WORD_TYPES } from "@lib/vorschlag/form.ts";
import {
  ADDITIONAL_EXAMPLES_MAX,
  ADDITIONAL_MEANINGS_MAX,
  SUGGESTED_ARTICLES,
  ADDITIONAL_EXAMPLE_MAX,
  ADDITIONAL_MEANING_MAX,
  ORIGIN_MAX,
  PLURAL_MAX,
} from "bs-shared/submissionLimits";
import { computed, defineAsyncComponent, ref, watch } from "vue";

// "Mehr zum Wort" (SPEC D2): the optional word details. `open` is the section's state: the topics load once it opens.
const { open } = defineProps<{ open: boolean }>();
const form = defineModel<VorschlagForm>({ required: true });

const IconPlus = defineAsyncComponent(() => import("virtual:icons/lucide/plus"));

const themen = ref<{ name: string; slug: string }[]>(themenCache);
const allThemen = ref(false);
const themenFailed = ref(false);
let themenLoading = false;
const loadThemen = async (): Promise<void> => {
  if (themenLoading || themen.value.length) return;
  themenLoading = true;
  try {
    const res = await fetch("/api/vorschlag-options");
    if (!res.ok) throw new Error(String(res.status));
    themen.value = themenCache = ((await res.json()) as { themen: typeof themen.value }).themen;
    themenFailed.value = false;
  } catch {
    // The form works without the pills; the next time "Mehr zum Wort" opens it asks again.
    themenFailed.value = true;
  } finally {
    themenLoading = false;
  }
};
watch(
  () => open,
  (isOpen) => isOpen && void loadThemen(),
  { immediate: true },
);
const shownThemen = computed(() =>
  allThemen.value ? themen.value : themen.value.filter((t) => form.value.themen.includes(t.slug)),
);
</script>

<style lang="scss">
@use "@styles/components/vorschlag-more";
</style>
