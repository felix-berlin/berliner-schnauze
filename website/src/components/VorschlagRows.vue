<template>
  <fieldset class="c-vorschlag-rows">
    <legend class="legend">{{ legend }}</legend>
    <div v-for="(_, index) in model" :key="index" class="row">
      <label class="u-sr-only" :for="`${uid}-${index}`">{{ legend }} {{ index + 1 }}</label>
      <component
        :is="multiline ? 'textarea' : 'input'"
        :id="`${uid}-${index}`"
        v-model="model[index]"
        class="c-input input"
        :class="{ 'c-textarea': multiline }"
        :maxlength="max"
        autocomplete="off"
        v-bind="multiline ? { rows: 2 } : { type: 'text' }"
      />
      <button
        type="button"
        class="c-link remove"
        :aria-label="`${legend} ${index + 1} entfernen`"
        @click="model.splice(index, 1)"
      >
        <IconTrash aria-hidden="true" width="18" height="18" />
      </button>
    </div>
    <button v-if="model.length < LIST_MAX" type="button" class="c-link add" @click="model.push('')">
      <IconPlus aria-hidden="true" width="16" height="16" />{{ addLabel }}
    </button>
  </fieldset>
</template>

<script setup lang="ts">
import { LIST_MAX } from "@lib/vorschlag/form.ts";
import { defineAsyncComponent, useId } from "vue";

defineProps<{ addLabel: string; legend: string; max: number; multiline?: boolean }>();
const model = defineModel<string[]>({ required: true });
const uid = useId();

const IconPlus = defineAsyncComponent(() => import("virtual:icons/lucide/plus"));
const IconTrash = defineAsyncComponent(() => import("virtual:icons/lucide/trash-2"));
</script>

<style lang="scss">
@use "@styles/components/vorschlag-rows";
</style>
