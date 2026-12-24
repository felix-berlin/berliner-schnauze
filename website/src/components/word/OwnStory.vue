<template>
  <div class="c-own-story">
    <p v-if="deleted" class="status" role="status">Jelöscht.</p>

    <template v-else>
      <p class="head"><b>Deine Jeschichte</b>, wird jeprüft<span> · nur für dich sichtbar</span></p>

      <form v-if="editing" novalidate @submit.prevent="save">
        <label class="label" :for="`${uid}-text`">Jeschichte bearbeiten</label>
        <textarea
          :id="`${uid}-text`"
          ref="field"
          v-model="draft"
          class="c-textarea"
          rows="3"
          :maxlength="STORY_TEXT_MAX"
        />
        <p v-if="expired" class="hint">Die 5 Minuten sind um. Speichern jeht nich mehr.</p>
        <div class="actions">
          <button
            class="c-button"
            data-variant="primary"
            type="submit"
            :aria-busy="busy"
            :aria-disabled="expired || undefined"
          >
            {{ failed && !refused ? "Nochmal versuchen" : "Speichern" }}
          </button>
          <button class="c-link" type="button" @click="stopEditing">Abbrechen</button>
          <span v-if="!expired" class="left">noch {{ clock }} Min.</span>
        </div>
      </form>

      <template v-else>
        <p class="text">{{ shownText }}</p>
        <div v-if="editable" class="meta">
          <span class="left">Bearbeiten und Löschen noch {{ clock }} Min.</span>
          <span class="tools">
            <button class="c-link" type="button" @click="startEditing">
              <Pencil aria-hidden="true" height="16" width="16" /> Bearbeiten
            </button>
            <button class="c-link" type="button" @click="confirming = true">
              <Trash2 aria-hidden="true" height="16" width="16" /> Löschen
            </button>
          </span>
        </div>
      </template>

      <div
        v-if="confirming"
        class="c-state"
        data-variant="error"
        role="alertdialog"
        aria-label="Jeschichte löschen?"
      >
        <CircleAlert aria-hidden="true" height="18" width="18" />
        <span class="body"> <b>Jeschichte löschen?</b> Dit jeht nich rückgängig. </span>
        <span class="tools">
          <button
            class="c-button"
            data-variant="primary"
            type="button"
            :aria-busy="busy"
            @click="remove"
          >
            Löschen
          </button>
          <button class="c-link" type="button" @click="confirming = false">Behalten</button>
        </span>
      </div>

      <div class="u-sr-only-empty" role="alert">
        <div v-if="failed" class="c-state" data-variant="error">
          <CircleAlert aria-hidden="true" height="18" width="18" />
          <span class="body"><b>Nich jesendet.</b> {{ reason }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { reportError } from "@utils/reportError.ts";
import { useIntervalFn } from "@vueuse/core";
import { storyText } from "bs-shared/stories";
import { STORY_TEXT_MAX } from "bs-shared/submissionLimits";
import { EDIT_WINDOW_MS } from "payload-app/comments";
import CircleAlert from "virtual:icons/lucide/circle-alert";
import Pencil from "virtual:icons/lucide/pencil";
import Trash2 from "virtual:icons/lucide/trash-2";
import { computed, nextTick, ref, useId, useTemplateRef } from "vue";

const props = defineProps<{
  /** Time of sending (ms); with `editKey` the story is editable until `at` + 5 minutes. */
  at?: number;
  editKey?: string;
  id: string;
  text: string;
}>();

const emit = defineEmits<{ deleted: []; updated: [text: string] }>();

const uid = useId();
const field = useTemplateRef<HTMLTextAreaElement>("field");
const now = ref(Date.now());
// The countdown ticks only while there is a window to count down.
const { pause } = useIntervalFn(
  () => {
    now.value = Date.now();
    if (props.at === undefined || now.value >= props.at + EDIT_WINDOW_MS) pause();
  },
  1000,
  { immediate: props.at !== undefined && Boolean(props.editKey) },
);

const shownText = ref(props.text);
const draft = ref("");
const editing = ref(false);
const confirming = ref(false);
const deleted = ref(false);
const busy = ref(false);
const failed = ref(false);
const reason = ref("");
// The server refused (key, window or text): another try with the same input cannot succeed.
const refused = ref(false);
const OFFLINE = "Keene Verbindung. Dein Text bleibt stehen.";

const left = computed(() =>
  props.at === undefined ? 0 : Math.max(0, props.at + EDIT_WINDOW_MS - now.value),
);
const expired = computed(() => left.value === 0);
// Editing needs the key and time left; a story that is already in the edit form stays there when the time runs out.
const editable = computed(() => Boolean(props.editKey) && !expired.value);
const clock = computed(() => {
  const s = Math.ceil(left.value / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
});

const startEditing = async (): Promise<void> => {
  draft.value = shownText.value;
  failed.value = false;
  editing.value = true;
  await nextTick();
  field.value?.focus();
};
const stopEditing = (): void => {
  editing.value = false;
  failed.value = false;
};

// The key goes with every change; a refusal or a lost connection keeps the form and the text.
const call = async (method: "DELETE" | "PATCH", body: Record<string, string>): Promise<boolean> => {
  busy.value = true;
  failed.value = false;
  refused.value = false;
  try {
    const res = await fetch(`/api/comments/${props.id}`, {
      body: JSON.stringify({ editKey: props.editKey, ...body }),
      headers: { "Content-Type": "application/json" },
      method,
    });
    if (res.status >= 500) reportError(new Error(`[own-story] ${method} -> ${res.status}`));
    if (res.ok) return true;
    failed.value = true;
    if (res.status < 500) {
      const data = (await res.json().catch(() => null)) as null | { error?: string };
      refused.value = true;
      reason.value = data?.error ?? "Dit wurde abjelehnt.";
    } else reason.value = OFFLINE;
    return false;
  } catch (error) {
    reportError(error);
    reason.value = OFFLINE;
    failed.value = true;
    return false;
  } finally {
    busy.value = false;
  }
};

const save = async (): Promise<void> => {
  if (expired.value || busy.value) return;
  const parsed = storyText.safeParse(draft.value);
  if (!parsed.success) {
    failed.value = true;
    refused.value = false;
    reason.value = parsed.error.issues[0]!.message;
    return;
  }
  const text = parsed.data;
  if (!(await call("PATCH", { text }))) return;
  shownText.value = text;
  editing.value = false;
  emit("updated", text);
};

const remove = async (): Promise<void> => {
  if (busy.value || !(await call("DELETE", {}))) return;
  confirming.value = false;
  deleted.value = true;
  emit("deleted");
};
</script>

<style lang="scss">
@use "@styles/components/own-story";
</style>
