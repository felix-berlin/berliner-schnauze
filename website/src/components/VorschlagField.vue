<template>
  <div class="c-vorschlag-field" :data-invalid="error ? '' : undefined">
    <label :for="id" class="label">{{ label }}</label>
    <p v-if="hint" :id="`${id}-hint`" class="hint">{{ hint }}</p>
    <slot :describedby="describedby" :invalid="Boolean(error)" />
    <p v-if="error" :id="`${id}-error`" class="error">
      <IconAlert class="icon" aria-hidden="true" width="16" height="16" />{{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from "vue";

const { error, hint, id } = defineProps<{
  error?: string | undefined;
  hint?: string;
  id: string;
  label: string;
}>();

const IconAlert = defineAsyncComponent(() => import("virtual:icons/lucide/circle-alert"));

// The error joins aria-describedby only while it shows, so a screen reader does not read it from page load.
const describedby = computed(
  () => [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
);
</script>

<style lang="scss">
@use "@styles/components/vorschlag-field";
</style>
