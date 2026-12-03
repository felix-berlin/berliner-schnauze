<template>
  <component :is="as" class="sk-scope" :aria-busy="busy" :style="{ '--_delay': `${delay}ms` }">
    <!-- One announcement per load: the region is always there and only its text changes, so it is announced.
         The placeholders themselves are mute. -->
    <span class="u-sr-only" role="status">{{ busy ? label : "" }}</span>
    <slot v-if="showSkeleton" name="skeleton" />
    <div v-else-if="!busy && $slots.default" class="sk-real"><slot /></div>
  </component>
</template>

<script setup lang="ts">
import { onScopeDispose, ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    busy: boolean;
    label?: string;
    /** Placeholders appear after this many ms; a faster answer never shows one. */
    delay?: number;
    /** Once visible, a placeholder stays at least this many ms (no flash). */
    minVisible?: number;
    as?: string;
  }>(),
  { as: "div", delay: 250, label: "Lädt …", minVisible: 300 },
);

const showSkeleton = ref(false);
let shownAt = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

watch(
  () => props.busy,
  (busy) => {
    clearTimeout(timer);
    if (busy && props.delay <= 0) {
      // No wait: the first frame already has the placeholder.
      shownAt = Date.now();
      showSkeleton.value = true;
    } else if (busy) {
      timer = setTimeout(() => {
        shownAt = Date.now();
        showSkeleton.value = true;
      }, props.delay);
    } else if (showSkeleton.value) {
      const left = props.minVisible - (Date.now() - shownAt);
      if (left > 0) timer = setTimeout(() => (showSkeleton.value = false), left);
      else showSkeleton.value = false;
    }
  },
  { immediate: true },
);

onScopeDispose(() => clearTimeout(timer));
</script>
