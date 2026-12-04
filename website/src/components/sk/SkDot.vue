<template>
  <span class="sk sk-dot" :style="{ '--s': `${size}px` }" />
</template>

<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 40 });
</script>
