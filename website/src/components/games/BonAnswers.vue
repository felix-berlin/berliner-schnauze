<template>
  <div class="c-bon-answers">
    <button
      v-for="side in SIDES"
      :key="side.id"
      class="choice"
      type="button"
      :data-side="side.id"
      :data-chosen="chosen === side.real ? 'true' : undefined"
      :aria-keyshortcuts="side.key"
      :aria-disabled="locked ? 'true' : undefined"
      @click="!locked && emit('answer', side.real)"
    >
      <component :is="side.icon" class="arrow" width="22" height="22" aria-hidden="true" />
      <span class="text">
        <b>{{ side.label }}</b>
        <small>{{ side.note }}</small>
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import LeftIcon from "virtual:icons/lucide/arrow-left";
import RightIcon from "virtual:icons/lucide/arrow-right";

defineProps<{ locked?: boolean; chosen?: boolean }>();
const emit = defineEmits<{ answer: [real: boolean] }>();

const SIDES = [
  {
    icon: LeftIcon,
    id: "nee",
    key: "ArrowLeft",
    label: "Nee",
    note: "erfunden oder Hochdeutsch",
    real: false,
  },
  { icon: RightIcon, id: "ja", key: "ArrowRight", label: "Ja", note: "Berlinerisch", real: true },
];
</script>

<style lang="scss">
@use "@styles/components/bon-answers";
</style>
