<template>
  <span class="sk sk-box" :style="{ '--r': ratio }" />
</template>

<script setup lang="ts">
withDefaults(defineProps<{ ratio?: string }>(), { ratio: "4 / 3" });
</script>
