<template>
  <div class="c-vorschlag-about">
    <p class="hint">Nur für Rückfragen. Deine E-Mail-Adresse wird nicht veröffentlicht.</p>
    <div class="pair">
      <VorschlagField id="vorschlag-name" label="Name" :error="nameError">
        <template #default="{ describedby, invalid }">
          <input
            id="vorschlag-name"
            v-model="profile.name"
            class="c-input"
            type="text"
            autocomplete="name"
            :maxlength="SUGGESTER_NAME_MAX"
            :aria-describedby="describedby"
            :aria-invalid="invalid"
          />
        </template>
      </VorschlagField>
      <VorschlagField id="vorschlag-email" label="E-Mail" :error="error">
        <template #default="{ describedby, invalid }">
          <input
            id="vorschlag-email"
            v-model="profile.email"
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
    <p v-if="stored" class="stored" role="status">
      Name und E-Mail sind in diesem Browser gespeichert, damit du sie beim nächsten Vorschlag nicht
      neu eingeben musst.
      <button type="button" class="c-textlink" @click="emit('forget')">Vergessen</button>
    </p>
    <label v-else class="check">
      <input v-model="remember" type="checkbox" />
      <span>In diesem Browser merken</span>
    </label>
  </div>
</template>

<script setup lang="ts">
import type { VorschlagProfile } from "@lib/vorschlag/form.ts";

import VorschlagField from "@components/VorschlagField.vue";
import { SUGGESTER_MAIL_MAX, SUGGESTER_NAME_MAX } from "bs-shared/submissionLimits";

// "Über dich" (SPEC D2, G3): name and e-mail, kept in this browser after the tick; `stored` shows the forget line.
const { error, nameError, stored } = defineProps<{
  error?: string | undefined;
  nameError?: string | undefined;
  stored: boolean;
}>();
const profile = defineModel<VorschlagProfile>({ required: true });
const remember = defineModel<boolean>("remember", { required: true });
const emit = defineEmits<{ forget: [] }>();
</script>

<style lang="scss">
@use "@styles/components/vorschlag-about";
</style>
