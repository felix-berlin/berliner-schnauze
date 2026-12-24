<template>
  <fieldset class="c-vorschlag-rows">
    <legend class="legend">{{ legend }}</legend>
    <div v-for="(_, index) in model" :key="index" class="row">
      <label class="u-sr-only" :for="`${uid}-${index}`">{{ legend }} {{ index + 1 }}</label>
      <!-- Two elements, not <component :is>: v-model on a dynamic tag binds as a component model and never reaches the field. -->
      <textarea
        v-if="multiline"
        :id="`${uid}-${index}`"
        v-model="model[index]"
        class="c-input c-textarea"
        :maxlength="max"
        autocomplete="off"
        rows="2"
      />
      <input
        v-else
        :id="`${uid}-${index}`"
        v-model="model[index]"
        class="c-input"
        :maxlength="max"
        autocomplete="off"
        type="text"
      />
      <button
        type="button"
        class="c-icon-button"
        :aria-label="`${legend} ${index + 1} entfernen`"
        @click="model.splice(index, 1)"
      >
        <IconTrash aria-hidden="true" width="18" height="18" />
      </button>
    </div>
    <button v-if="model.length < rows" type="button" class="c-textlink" @click="model.push('')">
      <IconPlus aria-hidden="true" width="16" height="16" />{{ addLabel }}
    </button>
  </fieldset>
</template>

<script setup lang="ts">
import { defineAsyncComponent, useId } from "vue";

/** `max` counts the characters of one row, `rows` the rows. */
defineProps<{
  addLabel: string;
  legend: string;
  max: number;
  multiline?: boolean;
  rows: number;
}>();
const model = defineModel<string[]>({ required: true });
const uid = useId();

const IconPlus = defineAsyncComponent(() => import("virtual:icons/lucide/plus"));
const IconTrash = defineAsyncComponent(() => import("virtual:icons/lucide/trash-2"));
</script>

<style lang="scss">
@use "@styles/components/vorschlag-rows";
</style>
