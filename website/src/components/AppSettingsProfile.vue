<template>
  <li tabindex="-1" :data-open="isOpen || undefined" class="profile">
    <form
      v-if="isOpen"
      novalidate
      aria-label="Name und E-Mail ändern"
      @submit.prevent="submit"
      @keydown.esc="close"
    >
      <p class="title">Name und E-Mail</p>
      <div class="pair">
        <VorschlagField id="settings-name" label="Name" optional alert :error="errors.name">
          <template #default="{ describedby, invalid }">
            <input
              id="settings-name"
              ref="nameField"
              v-model="draft.name"
              class="c-input"
              type="text"
              autocomplete="name"
              :maxlength="SUGGESTER_NAME_MAX"
              :aria-describedby="describedby"
              :aria-invalid="invalid"
            />
          </template>
        </VorschlagField>
        <VorschlagField id="settings-email" label="E-Mail" optional alert :error="errors.email">
          <template #default="{ describedby, invalid }">
            <input
              id="settings-email"
              ref="emailField"
              v-model="draft.email"
              class="c-input"
              type="email"
              autocomplete="email"
              :maxlength="SUGGESTER_MAIL_MAX"
              :aria-describedby="describedby"
              :aria-invalid="invalid"
            />
          </template>
        </VorschlagField>
      </div>
      <p class="note">
        Steht beim nächsten Wortvorschlag schon im Formular. Was du bereits abgeschickt hast, ändert
        sich dadurch nicht.
      </p>
      <div class="actions">
        <button type="submit" class="c-button" data-variant="primary lg soft">Speichern</button>
        <button type="button" class="c-textlink" @click="close">Abbrechen</button>
      </div>
    </form>
    <template v-else>
      <div>
        <p class="title">Name und E-Mail</p>
        <template v-if="profile">
          <p class="note value">{{ [profile.name, profile.email].filter(Boolean).join(", ") }}</p>
          <p class="note">Für deine Wortvorschläge</p>
        </template>
        <p v-else class="note">
          Einmal eintragen, dann musst du es bei Wortvorschlägen nicht jedes Mal tippen.
        </p>
      </div>
      <div class="links">
        <button
          ref="editButton"
          type="button"
          class="c-textlink"
          :aria-label="`Name und E-Mail ${profile ? 'ändern' : 'eintragen'}`"
          @click="open"
        >
          {{ profile ? "Ändern" : "Eintragen" }}
        </button>
        <button
          v-if="profile"
          type="button"
          class="c-textlink"
          data-forget
          aria-label="Name und E-Mail löschen"
          @click="emit('forget')"
        >
          Löschen
        </button>
      </div>
    </template>
  </li>
</template>

<script setup lang="ts">
import VorschlagField from "@components/VorschlagField.vue";
import { emptyForm, validate, type VorschlagProfile } from "@lib/vorschlag/form.ts";
import { SUGGESTER_MAIL_MAX, SUGGESTER_NAME_MAX } from "bs-shared/submissionLimits";
import { computed, nextTick, reactive, ref, useTemplateRef } from "vue";

const { profile, save } = defineProps<{
  profile: VorschlagProfile | null;
  /** Resolves to false when nothing was stored: the form then stays open. */
  save: (next: VorschlagProfile) => Promise<boolean>;
}>();
const emit = defineEmits<{ forget: [] }>();

const isOpen = ref(false);
const wasSubmitted = ref(false);
const draft = reactive<VorschlagProfile>({ email: "", name: "" });
const nameField = useTemplateRef<HTMLInputElement>("nameField");
const emailField = useTemplateRef<HTMLInputElement>("emailField");
const editButton = useTemplateRef<HTMLButtonElement>("editButton");

// The rules of the suggestion form; an error shows after the first try and goes once the address is right.
const rules = () => validate(emptyForm(), draft);
const errors = computed(() => (wasSubmitted.value ? rules() : {}));

async function open(): Promise<void> {
  Object.assign(draft, { email: profile?.email ?? "", name: profile?.name ?? "" });
  wasSubmitted.value = false;
  isOpen.value = true;
  await nextTick();
  nameField.value?.focus();
}

async function close(): Promise<void> {
  isOpen.value = false;
  await nextTick();
  editButton.value?.focus();
}

async function submit(): Promise<void> {
  wasSubmitted.value = true;
  const { email, name } = rules();
  if (email || name) {
    (name ? nameField : emailField).value?.focus();
    return;
  }
  if (await save({ email: draft.email.trim(), name: draft.name.trim() })) await close();
}
</script>
