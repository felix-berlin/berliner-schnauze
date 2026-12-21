<template>
  <form
    ref="root"
    @focusin.once="captchaOn = true"
    class="c-suggest-word-form c-form"
    novalidate
    data-track-content
    data-content-name="Word Suggest Form"
    data-content-piece="Wort einreichen"
    data-content-target="/wort-vorschlagen"
    @submit.prevent="onSubmit"
  >
    <div v-for="(group, groupIndex) in FIELD_GROUPS" :key="groupIndex" class="c-form__group">
      <div
        v-for="field in group"
        :key="field.name"
        class="c-form__item is-vertical"
        :class="{ [field.textarea ? 'c-textarea--error' : 'has-error']: errors[field.name] }"
      >
        <label
          class="c-form__label c-label"
          :class="{ 'is-required': field.required }"
          :for="field.id"
          >{{ field.label }}</label
        >
        <div class="c-floating-label">
          <textarea
            v-if="field.textarea"
            :id="field.id"
            v-model="form[field.name]"
            class="c-textarea"
            :name="field.id"
            rows="4"
            placeholder=" "
          />
          <input
            v-else
            :id="field.id"
            v-model="form[field.name]"
            class="c-input c-form__input"
            :class="{ 'c-input--email': field.type === 'email' }"
            :type="field.type ?? 'text'"
            :name="field.id"
            placeholder=" "
            :required="field.required"
          />
          <span v-if="errors[field.name]" class="error">
            <AlertBanner type="danger" class="c-alert--small">
              {{ errors[field.name] }}
            </AlertBanner>
          </span>
        </div>
      </div>
    </div>

    <SourcesField v-model="sources" :error="errors.sources" />

    <button
      class="c-button c-suggest-word-form__button"
      type="submit"
      :disabled="isSending"
      data-content-ignoreinteraction
    >
      <Transition name="fade" mode="out-in">
        <span v-if="!isSending">Wort einreichen</span>
        <span v-else>Wort wird gesendet</span>
      </Transition>
    </button>

    <TurnStile
      v-if="captchaOn"
      ref="turnstile"
      :site-key="TURNSTILE_SITE_KEY"
      @token="onToken"
      @error="onError"
    />
  </form>
</template>

<script setup lang="ts">
import SourcesField from "@components/SourcesField.vue";
import TurnStile from "@components/TurnStile.vue";
import { useContentTracking } from "@composables/useContentTracking";
import { useTurnstile } from "@composables/useTurnstile.ts";
import { type SourceDraft, sourcesPayload } from "@lib/sources.ts";
import { createToastNotify, dismissToast } from "@stores/toastNotify.ts";
import { trackEvent } from "@utils/analytics";
import { captchaWaitToast } from "@utils/captchaToast.ts";
import { type SuggestWord, suggestWordSchema } from "@utils/suggestWordSchema.ts";
import { useTimeoutFn } from "@vueuse/core";
import { TURNSTILE_SITE_KEY } from "astro:env/client";
import { defineAsyncComponent, onUnmounted, reactive, ref } from "vue";
import { z } from "zod";

const AlertBanner = defineAsyncComponent(() => import("@components/AlertBanner.vue"));

const { berlinerWord = "" } = defineProps<{ berlinerWord?: string }>();

type FieldName = keyof SuggestWord;
type TextFieldName = Exclude<FieldName, "sources">;

type Field = {
  id: string;
  label: string;
  name: TextFieldName;
  required?: boolean;
  textarea?: boolean;
  type?: "email";
};

// One inner array per c-form__group row; fields in a row sit side by side from md up.
const FIELD_GROUPS: Field[][] = [
  [
    { id: "berlinerWort", label: "Berliner Wort", name: "berlinerWord", required: true },
    {
      id: "translation",
      label: "Übersetzung in Hochdeutsche",
      name: "translation",
      required: true,
    },
  ],
  [{ id: "example", label: "Schreibe einen Beispielsatz:", name: "example", textarea: true }],
  [
    { id: "userName", label: "Dein Name (optional)", name: "userName" },
    { id: "userEmail", label: "Deine E-Mailadresse (optional)", name: "userMail", type: "email" },
  ],
];

const emptyForm = (): SuggestWord => ({
  berlinerWord: "",
  example: "",
  translation: "",
  userMail: "",
  userName: "",
});

const form = reactive<SuggestWord>({ ...emptyForm(), berlinerWord });
const sources = ref<SourceDraft[]>([]);
const errors = ref<Partial<Record<FieldName, string>>>({});
// The token is checked by the server; a token works once, so the widget is reset after every send.
const { failed: captchaFailed, onError, onToken, spend, token: turnstileToken } = useTurnstile();
// Cloudflare's script loads only once the form is used (privacy policy, "Spam-Schutz").
const captchaOn = ref(false);
const isSending = ref(false);

const root = ref<HTMLFormElement | null>(null);
useContentTracking(root);

// Keep the sent values visible for a moment before clearing the form.
const { start: scheduleReset } = useTimeoutFn(
  () => {
    Object.assign(form, emptyForm());
    sources.value = [];
  },
  3000,
  {
    immediate: false,
  },
);

// The toast's "Nochmal versuchen" holds this form's state: after a navigation away it must not send it.
onUnmounted(() => dismissToast("suggest-send"));

const onSubmit = async (): Promise<void> => {
  const result = suggestWordSchema.safeParse({ ...form, sources: sourcesPayload(sources.value) });
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    errors.value = Object.fromEntries(
      Object.entries(fieldErrors).map(([name, messages]) => [name, messages?.[0]]),
    );
    return;
  }
  errors.value = {};
  if (!turnstileToken.value) {
    createToastNotify(captchaWaitToast(captchaFailed.value));
    return;
  }
  if (isSending.value) return;

  isSending.value = true;
  // undefined = sent; otherwise the server's message, if it gave one
  const failure = await fetch("/api/suggest-word", {
    body: JSON.stringify({ ...result.data, turnstileToken: turnstileToken.value }),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  })
    .then(async (res) =>
      res.ok ? undefined : String((await res.json().catch(() => ({})))?.error ?? ""),
    )
    .catch(() => "");
  isSending.value = false;
  spend();

  if (failure !== undefined) {
    createToastNotify({
      actions: [{ label: "Nochmal versuchen", onClick: () => void onSubmit() }],
      id: "suggest-send",
      status: "error",
      // The server says why (daily cap, rejected input): a generic text could be wrong.
      text:
        failure || "Dein Vorschlag konnte nicht verschickt werden. Deine Eingaben sind noch da.",
      title: "Nich jesendet",
    });
    return;
  }

  createToastNotify({
    id: "suggest-send",
    status: "success",
    text: "Danke! Ick kiek ma det an.",
    title: "Vorschlag is raus",
  });
  trackEvent("Form", "Send", "Word Suggestion");
  scheduleReset();
};
</script>

<style lang="scss">
@use "@styles/components/floating-label";
@use "@styles/components/form";
@use "@styles/components/suggest-word-form";
</style>
