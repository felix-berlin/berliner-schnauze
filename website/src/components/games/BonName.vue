<template>
  <p v-if="known && !editing" class="c-bon-name">
    <span>Du spielst als <b class="name">{{ shown.name }}</b>.</span>
    <button
      ref="link"
      class="c-textlink"
      data-variant="strong"
      type="button"
      aria-expanded="false"
      @click="edit"
    >
      Ändern
    </button>
    <span v-if="justSaved" class="u-sr-only" role="status">Jespeichert</span>
  </p>

  <form v-else class="c-bon-name" data-variant="edit" novalidate @submit.prevent="save">
    <label for="bon-name-input" class="title">Wie willst du hier heißen?</label>
    <div class="line">
      <span class="field">
        <input
          id="bon-name-input"
          ref="input"
          v-model="draft"
          class="c-input"
          type="text"
          maxlength="24"
          autocomplete="nickname"
          :placeholder="`Anonym${shown.tag ? ` #${shown.tag}` : ''}`"
          :disabled="saving"
          :aria-invalid="error === 'rejected' || error === 'far-right' ? 'true' : undefined"
          aria-describedby="bon-name-hint bon-name-error"
          @input="error = undefined"
          @keydown.esc="close"
        />
      </span>
      <button class="c-button" data-variant="card" type="submit" :aria-busy="saving">
        Eintragen
      </button>
    </div>
    <span id="bon-name-hint" class="hint">
      Höchstens 24 Zeichen, für alle sichtbar. Ohne Namen bleibst du anonym.
    </span>
    <div id="bon-name-error" aria-live="assertive">
      <div v-if="error" class="c-state" data-variant="error" role="alert">
        <AlertIcon aria-hidden="true" height="18" width="18" />
        <span class="body">
          <template v-if="error === 'far-right'">
            <b>Rechtsextreme Namen jibt’s hier nich.</b>
            <span>Willst du raus aus der rechten Szene? Such dir Hilfe:</span>
            <a
              class="c-textlink"
              href="https://www.exit-deutschland.de/"
              target="_blank"
              rel="noopener noreferrer"
              >EXIT-Deutschland</a
            >
          </template>
          <span v-else class="problem">{{ texts[error] }}</span>
        </span>
      </div>
    </div>
    <button v-if="known" class="c-textlink" data-variant="quiet" type="button" @click="close">
      Abbrechen
    </button>
  </form>
</template>

<script setup lang="ts">
import { renamePlayer, rememberName, type PlayerName } from "@services/bonPlayerApi.ts";
import { ANONYM, nameCategory } from "payload-app/bon-names";
import AlertIcon from "virtual:icons/lucide/circle-alert";
import { computed, nextTick, ref, watch } from "vue";

const props = defineProps<PlayerName>();
const emit = defineEmits<{ saved: [PlayerName] }>();

type Problem = "rejected" | "far-right" | "limit" | "net";
const texts: Record<Exclude<Problem, "far-right">, string> = {
  limit: "Für heute reicht’s mit Umbenennen. Morgen geht es wieder.",
  net: "Dein Name ist nicht angekommen. Versuch es noch mal.",
  rejected: "Der Name jeht so nich. Bitte keine Beleidigungen.",
};

const shown = ref<PlayerName>({ name: props.name, tag: props.tag });
watch(
  () => [props.name, props.tag],
  () => (shown.value = { name: props.name, tag: props.tag }),
);
// „Anonym“ is no name yet: the field stands open for it.
const known = computed(() => Boolean(shown.value.name) && shown.value.name !== ANONYM);

const editing = ref(false);
const draft = ref("");
const saving = ref(false);
const error = ref<Problem>();
const justSaved = ref(false);
const input = ref<HTMLInputElement>();
const link = ref<HTMLButtonElement>();

async function edit() {
  draft.value = shown.value.name;
  error.value = undefined;
  justSaved.value = false;
  editing.value = true;
  await nextTick();
  input.value?.focus();
  input.value?.select();
}

async function close() {
  if (saving.value || !known.value) return;
  editing.value = false;
  error.value = undefined;
  await nextTick();
  link.value?.focus();
}

async function save() {
  if (saving.value) return; // one PATCH in flight
  saving.value = true;
  error.value = undefined;
  try {
    const reply = await renamePlayer(draft.value);
    shown.value = reply;
    rememberName(reply.name);
    emit("saved", reply);
    saving.value = false;
    editing.value = false;
    justSaved.value = true;
    await nextTick();
    link.value?.focus();
  } catch (e) {
    const status = (e as { status?: number }).status;
    // The server only says 422; the same filter tells a far-right name apart for the exit hint.
    error.value =
      status === 422
        ? nameCategory(draft.value.trim()) === "far-right"
          ? "far-right"
          : "rejected"
        : status === 429
          ? "limit"
          : "net";
    saving.value = false;
    await nextTick();
    input.value?.focus();
  }
}
</script>

<style lang="scss">
@use "@styles/components/bon-name";
</style>
