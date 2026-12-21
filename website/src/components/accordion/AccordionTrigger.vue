<template>
  <summary class="trigger">
    <component :is="level ? `h${level}` : 'span'" class="label">
      <span data-slot><slot /></span>
      <span v-if="$slots.extra" class="extra" data-slot><slot name="extra" /></span>
    </component>
    <span class="icon" aria-hidden="true" data-slot>
      <slot name="icon">
        <component :is="ChevronDown" width="18" height="18" />
      </slot>
    </span>
  </summary>
</template>

<script setup lang="ts">
import { defineAsyncComponent } from "vue";

defineProps<{
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}>();

const ChevronDown = defineAsyncComponent(() => import("virtual:icons/lucide/chevron-down"));
</script>
