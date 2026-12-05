<template>
  <span class="sk sk-num" :style="{ '--digits': digits }" />
</template>

<script setup lang="ts">
withDefaults(defineProps<{ digits?: number }>(), { digits: 2 });
</script>
