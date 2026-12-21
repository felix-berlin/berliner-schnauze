<template>
  <fieldset
    class="c-sources-field"
    :data-variant="plain ? 'plain' : undefined"
    :aria-describedby="hintId"
  >
    <legend v-if="!plain" class="legend">Quellen <span class="optional">(optional)</span></legend>
    <legend v-else class="u-sr-only">Quellen</legend>
    <p :id="hintId" class="hint">
      {{
        plain
          ? "Woher kennst du das Wort?"
          : "Woher weeßte dit? Buch, Wörterbuch oder Webseite: Text, Link oder beides."
      }}
    </p>

    <component
      :is="plain ? 'fieldset' : 'div'"
      v-for="(row, index) in model"
      :key="row.id"
      class="source"
      @focusout="checked.add(row.id)"
    >
      <legend v-if="plain" class="row-legend">Quelle {{ index + 1 }}</legend>
      <div class="field">
        <label class="label" :for="`${uid}-${row.id}-text`">{{
          plain ? "Titel oder Beschreibung" : `Quelle ${index + 1}: Text`
        }}</label>
        <input
          :id="`${uid}-${row.id}-text`"
          v-model="row.text"
          class="c-input"
          type="text"
          autocomplete="off"
          :maxlength="SOURCE_TEXT_MAX"
          :placeholder="plain ? undefined : 'z. B. Wahrig Herkunftswörterbuch'"
        />
      </div>
      <div class="field">
        <label class="label" :for="`${uid}-${row.id}-url`">{{
          plain ? "Link" : `Quelle ${index + 1}: Link`
        }}</label>
        <input
          :id="`${uid}-${row.id}-url`"
          v-model="row.url"
          class="c-input"
          type="url"
          autocapitalize="none"
          autocomplete="off"
          :aria-describedby="shownError(row) ? `${uid}-${row.id}-error` : undefined"
          :aria-invalid="shownError(row) ? true : undefined"
          :maxlength="SOURCE_URL_MAX"
          placeholder="https://"
          spellcheck="false"
        />
      </div>
      <span v-if="plain" class="remove-cell">
        <button
          class="c-icon-button"
          type="button"
          :aria-label="`Quelle ${index + 1} entfernen`"
          @click="remove(index)"
        >
          <IconTrash aria-hidden="true" width="18" height="18" />
        </button>
      </span>
      <button v-else class="c-link remove" type="button" @click="remove(index)">
        Quelle {{ index + 1 }} entfernen
      </button>
      <span v-if="shownError(row)" :id="`${uid}-${row.id}-error`" class="error">{{
        shownError(row)
      }}</span>
    </component>

    <button
      v-if="model.length < SOURCES_MAX"
      :class="plain ? 'c-textlink' : 'c-link add'"
      type="button"
      @click="add"
    >
      <IconPlus v-if="plain" aria-hidden="true" width="16" height="16" />
      {{ model.length && !plain ? "Noch eene Quelle" : "Quelle hinzufügen" }}
    </button>
    <!-- From the form: the server's refusal or a failed check of the whole list. -->
    <span v-if="error" class="error" role="alert">{{ error }}</span>
  </fieldset>
</template>

<script setup lang="ts">
import { newSourceRow, rowError, type SourceDraft } from "@lib/sources.ts";
import { SOURCE_TEXT_MAX, SOURCE_URL_MAX, SOURCES_MAX } from "payload-app/submission-limits";
import { defineAsyncComponent, reactive, useId } from "vue";

const IconPlus = defineAsyncComponent(() => import("virtual:icons/lucide/plus"));
const IconTrash = defineAsyncComponent(() => import("virtual:icons/lucide/trash-2"));

defineProps<{ error?: string | undefined; plain?: boolean }>();
// The parent turns the rows into the API shape with `sourcesPayload`.
const model = defineModel<SourceDraft[]>({ default: () => [] });

const uid = useId();
const hintId = `${uid}-hint`;
// A row's error shows once the visitor has left it (not while typing a half-finished link).
const checked = reactive(new Set<number>());
const shownError = (row: SourceDraft): string | null =>
  checked.has(row.id) ? rowError(row) : null;

const add = (): void => {
  model.value = [...model.value, newSourceRow()];
};
const remove = (index: number): void => {
  model.value = model.value.filter((_, i) => i !== index);
};
</script>

<style lang="scss">
@use "@styles/components/sources-field";
</style>
