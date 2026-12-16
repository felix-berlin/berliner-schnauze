<template>
  <div v-if="replies.length" class="c-story-replies">
    <ul class="list">
      <li v-for="r in shown" :id="`reply-${r.id}`" :key="r.id" class="reply">
        <p class="text">{{ r.text }}</p>
        <div class="meta">
          <span class="by">
            <template v-if="r.byOperator">
              <span class="logo" aria-hidden="true"><BerlinerBaer :size="14" /></span>
              <b>Berliner Schnauze</b>
              <span class="badge">Wörterbuch</span>
            </template>
            <template v-else>{{ r.name || "aus der Community" }}</template>
            <template v-if="mounted"> · {{ agoLabel(r.createdAt) }}</template>
          </span>
          <StoryMenu
            :reported="reported.includes(r.id)"
            :story-id="`r${r.id}`"
            @copy="emit('copy', r)"
            @report="emit('report', r)"
          />
        </div>
        <slot v-if="reporting === r.id" name="form" :reply="r" />
      </li>
    </ul>
    <button v-if="rest > 0" class="more" type="button" @click="expand">
      {{ rest === 1 ? "1 weitere Antwort zeigen" : `${rest} weitere Antworten zeigen` }}
    </button>
  </div>
</template>

<script setup lang="ts">
import BerlinerBaer from "@components/kalle/BerlinerBaer.vue";
import StoryMenu from "@components/word/StoryMenu.vue";
import { agoLabel, type Reply } from "@lib/story.ts";
import { trackEvent } from "@utils/analytics";
import { computed, onMounted, ref } from "vue";

const props = defineProps<{
  /** Ids of the replies this device reported. */
  reported: string[];
  /** Id of the reply whose report form is open (shown through the `form` slot). */
  reporting: null | string;
  replies: Reply[];
}>();

const emit = defineEmits<{ copy: [reply: Reply]; report: [reply: Reply] }>();

const VISIBLE = 2;
const all = ref(false);
const mounted = ref(false);
// Relative times only after mount, so the server markup and the hydrated one cannot differ at a day boundary.
onMounted(() => (mounted.value = true));

const shown = computed(() => (all.value ? props.replies : props.replies.slice(0, VISIBLE)));
const rest = computed(() => props.replies.length - shown.value.length);
const expand = (): void => {
  trackEvent("Word", "Replies expanded", "", rest.value);
  all.value = true;
};
</script>

<style lang="scss">
@use "@styles/components/story-replies";
</style>
