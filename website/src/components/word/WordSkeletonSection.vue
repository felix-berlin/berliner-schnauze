<template>
  <section class="o-word-section">
    <header class="rail">
      <h2 class="title">{{ title }}</h2>
      <span v-if="$slots.count" class="count"><slot name="count" /></span>
      <!-- Not usable while the data is missing (SPEC §7): aria-disabled, out of the tab order. -->
      <button v-if="add" class="add" type="button" aria-disabled="true" tabindex="-1">
        <span class="plus" aria-hidden="true">+</span> Ergänzen
      </button>
    </header>
    <div class="body" :class="kind">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
// One section of the loading layer (WordSkeleton.vue): the real rail (title, count, "+ Ergänzen") with the
// placeholders as its body. `kind` names the body layout of word-skeleton (poll, plan, facts).
defineProps<{ title: string; add?: boolean; kind?: "poll" | "plan" | "facts" }>();
</script>
