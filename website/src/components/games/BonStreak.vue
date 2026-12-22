<template>
  <div class="c-bon-streak">
    <p v-if="!example" class="line">
      <b v-if="streak > 0 && !over">{{ label }}</b>
      <span v-else>{{ label }}</span>
      <span>{{ next }}</span>
    </p>
    <div class="fields" aria-hidden="true">
      <span
        v-for="n in count"
        :key="n"
        class="field"
        :data-state="!over && n <= streak ? 'on' : undefined"
      />
    </div>
    <div class="marks" aria-hidden="true">
      <span
        v-for="mark in STEPS"
        :key="mark.mult"
        class="mark"
        :style="{ gridColumn: mark.from }"
        :data-state="!over && streak >= mark.from ? 'on' : undefined"
        >×{{ mark.mult }}</span
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { computeMultiplier, MULTIPLIER_STEPS } from "payload-app/bon-rules";
import { computed } from "vue";

/** `over`: the last life is gone. `example`: the static picture of the rules, without the line of text. */
const props = defineProps<{ streak: number; over?: boolean; example?: boolean }>();

const STEPS = MULTIPLIER_STEPS.filter((s) => s.from > 0);
const count = STEPS.at(-1)!.from;

const label = computed(() => {
  if (props.over) return "Runde vorbei";
  if (!props.streak) return "Noch keine Serie";
  const mult = computeMultiplier(props.streak);
  return `Serie ${props.streak}${mult > 1 ? `, Punkte ×${mult}` : ""}`;
});

const next = computed(() => {
  if (props.over) return "";
  const step = STEPS.find((s) => s.from > props.streak);
  return step ? `noch ${step.from - props.streak} bis ×${step.mult}` : "mehr jeht nich";
});
</script>

<style lang="scss">
@use "@styles/components/bon-streak";
</style>
