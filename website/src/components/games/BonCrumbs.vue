<template>
  <!-- Same look as the other breadcrumbs of the site (c-anki-crumbs). -->
  <nav class="c-anki-crumbs" aria-label="Brotkrumen">
    <ol class="u-list-reset" role="list">
      <li><a href="/">Start</a></li>
      <template v-if="page">
        <li><a href="/games/berliner-oder-nicht">Berliner oder nich?</a></li>
        <li aria-current="page">{{ page }}</li>
      </template>
      <li v-else aria-current="page">Berliner oder nich?</li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
defineProps<{ page?: string }>();
</script>

<style lang="scss">
@use "@styles/components/anki-crumbs";
</style>
