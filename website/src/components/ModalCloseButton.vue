<template>
  <button
    class="c-button"
    data-variant="center-icon"
    type="button"
    aria-label="schließen"
    @click="close()"
  >
    <X />
  </button>
</template>

<script setup lang="ts">
import { close } from "@stores/modal.ts";
import X from "virtual:icons/lucide/x";
</script>
