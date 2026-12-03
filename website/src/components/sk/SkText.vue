<template>
  <span class="sk sk-text" :class="{ 'sk-text-inline': inline }" :style="{ '--w': w }" />
</template>

<script setup lang="ts">
withDefaults(defineProps<{ w?: string; inline?: boolean }>(), { inline: false, w: "100%" });
</script>
