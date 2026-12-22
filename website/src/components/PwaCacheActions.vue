<template>
  <div class="actions">
    <button
      type="button"
      class="c-button"
      data-variant="outline center-icon"
      :aria-busy="isReloading"
      :disabled="isLocked"
      @click="emit('reload')"
    >
      {{ isReloading ? "Lädt neu …" : "Alles neu laden" }}
    </button>
    <p class="note">
      {{
        isOnline
          ? "Hilft, wenn etwas veraltet aussieht oder klemmt. Holt die App-Dateien frisch und lädt die Seite neu."
          : "Löschen und neu laden geht erst wieder mit Verbindung. Sonst hättest du jetzt gar nichts mehr."
      }}
    </p>
    <div v-if="hasRest" class="rest">
      <button type="button" class="c-textlink" :disabled="isLocked" @click="emit('clear-rest')">
        Alles außer App-Dateien löschen
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const { isOnline, isReloading } = defineProps<{
  hasRest: boolean;
  isOnline: boolean;
  isReloading: boolean;
}>();
const emit = defineEmits<{ "clear-rest": []; reload: [] }>();

const isLocked = computed(() => !isOnline || isReloading);
</script>
