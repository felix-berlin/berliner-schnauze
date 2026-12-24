<template>
  <div class="c-story-form">
    <div v-if="done" class="c-state" data-variant="success" role="status">
      <Check aria-hidden="true" height="18" width="18" />
      <span class="body">
        <b>Danke, is anjekommen.</b>
        {{ mode === "report" ? "Ick kiek mir dit an." : "Wird vor der Veröffentlichung jeprüft." }}
      </span>
    </div>

    <form v-else novalidate :aria-labelledby="`${uid}-title`" @submit.prevent="onSubmit">
      <p :id="`${uid}-title`" class="title">{{ cfg.title }}</p>

      <div class="row">
        <label class="label" :for="`${uid}-text`">
          {{ cfg.label }}<span v-if="mode === 'report'" class="optional"> (optional)</span>
        </label>
        <textarea
          :id="`${uid}-text`"
          ref="field"
          v-model="text"
          class="c-textarea"
          rows="3"
          :maxlength="cfg.max"
          :placeholder="cfg.placeholder"
        />
        <span class="count">{{ text.length }} / {{ cfg.max }}</span>
      </div>

      <div v-if="mode === 'reply'" class="row">
        <label class="label" :for="`${uid}-name`">
          Dein Name<span class="optional"> (optional)</span>
        </label>
        <input
          :id="`${uid}-name`"
          v-model="name"
          class="c-input"
          type="text"
          :maxlength="SUBMISSION_NAME_MAX"
          placeholder="Vorname oder Spitzname"
        />
      </div>

      <TurnStile
        ref="turnstile"
        appearance="interaction-only"
        :site-key="TURNSTILE_SITE_KEY"
        :wrapper-id="`turnstile-${uid}`"
        @error="onError"
        @token="onToken"
      />

      <p class="foot">{{ cfg.foot }}</p>

      <!-- Always rendered: a live region is only announced when it exists before its text does. -->
      <div class="u-sr-only-empty" role="alert">
        <div v-if="failed" class="c-state" data-variant="error">
          <CircleAlert aria-hidden="true" height="18" width="18" />
          <span class="body">
            <b>Nich jesendet.</b>
            {{ reason || "Keene Verbindung. Dein Text bleibt stehen." }}
          </span>
        </div>
      </div>
      <div class="u-sr-only-empty" role="status">
        <div v-if="waiting" class="c-state">
          <Hourglass aria-hidden="true" height="18" width="18" />
          <span class="body">{{ waiting }}</span>
        </div>
      </div>

      <div class="actions">
        <button class="c-button" data-variant="primary" type="submit" :aria-busy="sending">
          {{ failed ? "Nochmal versuchen" : cfg.send }}
        </button>
        <button class="c-link" data-action="cancel" type="button" @click="emit('cancel')">
          Abbrechen
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import TurnStile from "@components/TurnStile.vue";
import { useTurnstile } from "@composables/useTurnstile.ts";
import { trackEvent } from "@utils/analytics";
import { captchaWaitToast } from "@utils/captchaToast.ts";
import { reportError } from "@utils/reportError.ts";
import { TURNSTILE_SITE_KEY } from "astro:env/client";
import { commentReportSchema, replyCreateSchema } from "bs-shared/stories";
import {
  COMMENT_REPORT_REASON_MAX,
  STORY_TEXT_MAX,
  SUBMISSION_NAME_MAX,
} from "bs-shared/submissionLimits";
import Check from "virtual:icons/lucide/check";
import CircleAlert from "virtual:icons/lucide/circle-alert";
import Hourglass from "virtual:icons/lucide/hourglass";
import { computed, onMounted, ref, useId, useTemplateRef } from "vue";

/** What the server answered to a sent reply (`editKey` opens the 5-minute edit window); empty for a report. */
export type StoryFormResult = { editKey?: string; id?: number; text: string };

const props = defineProps<{
  /** "report" posts to /api/comment-reports, "reply" to /api/comments. */
  mode: "reply" | "report";
  /** Id of the Jeschichte (the report target, or the parent of the reply). */
  storyId: string;
}>();

const emit = defineEmits<{ cancel: []; done: [result: StoryFormResult] }>();

// TODO(v23): G6 the reply limit (500) is a proposal.
const CONFIG = {
  reply: {
    endpoint: "/api/comments",
    foot: "Wird vor der Veröffentlichung jeprüft. Ohne Namen steht da „aus der Community“.",
    label: "Deine Antwort",
    max: STORY_TEXT_MAX,
    placeholder: "",
    send: "Antwort abschicken",
    title: "Antwort auf diese Jeschichte",
  },
  report: {
    endpoint: "/api/comment-reports",
    foot: "Ick kiek mir jede Meldung an. Bei mehreren Meldungen wird die Jeschichte erstmal ausjeblendet.",
    label: "Grund",
    max: COMMENT_REPORT_REASON_MAX,
    placeholder: "Wat stimmt nich? Zum Beispiel beleidigend, Werbung oder persönliche Daten.",
    send: "Melden",
    title: "Jeschichte melden",
  },
} as const;

const uid = useId();
const cfg = computed(() => CONFIG[props.mode]);
const field = useTemplateRef<HTMLTextAreaElement>("field");
const text = ref("");
const name = ref("");
const done = ref(false);
const failed = ref(false);
const reason = ref("");
const waiting = ref("");
const sending = ref(false);

let sendWhenReady = false;
const {
  failed: captchaFailed,
  onError,
  onToken,
  spend,
  token,
} = useTurnstile(() => {
  waiting.value = "";
  if (sendWhenReady) {
    sendWhenReady = false;
    void send();
  }
});

onMounted(() => field.value?.focus());

const body = (turnstileToken: string): Record<string, unknown> =>
  props.mode === "report"
    ? { commentId: Number(props.storyId), reason: text.value.trim(), turnstileToken }
    : {
        name: name.value.trim(),
        parentId: Number(props.storyId),
        text: text.value.trim(),
        turnstileToken,
      };

const onSubmit = async (): Promise<void> => {
  if (sending.value) return;
  // The route's own schema: what it would refuse is not sent (and needs no captcha token).
  const schema = props.mode === "report" ? commentReportSchema : replyCreateSchema;
  const refusal = schema.safeParse(body("")).error?.issues[0]?.message;
  if (refusal) {
    failed.value = true;
    reason.value = refusal;
    return;
  }
  if (!token.value) {
    waiting.value = captchaWaitToast(captchaFailed.value).text;
    sendWhenReady = !captchaFailed.value; // the click is not lost: it sends as soon as the token arrives
    return;
  }
  await send();
};

const send = async (): Promise<void> => {
  sending.value = true;
  failed.value = false;
  reason.value = "";
  const sent = token.value;
  try {
    const res = await fetch(cfg.value.endpoint, {
      body: JSON.stringify(body(sent)),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    const data = (await res.json().catch(() => null)) as null | {
      editKey?: string;
      error?: string;
      id?: number;
      message?: string;
    };
    if (res.ok) {
      done.value = true;
      emit("done", { editKey: data?.editKey, id: data?.id, text: text.value.trim() });
      // Last: tracking must never turn an accepted send into the error state of the catch below.
      trackEvent("Word", props.mode === "reply" ? "Story reply sent" : "Story reported", "");
      return;
    }
    // The server's German text (field message, captcha refusal, rate limit) for a refusal; a server fault keeps the
    // offline text and goes to the log (status only, never the input).
    if (res.status >= 500) reportError(new Error(`[story-form] ${props.mode} -> ${res.status}`));
    else reason.value = data?.message ?? data?.error ?? "Dit wurde abjelehnt.";
    failed.value = true;
  } catch (error) {
    reportError(error);
    failed.value = true;
  } finally {
    sending.value = false;
    spend(); // the token is spent; the widget issues the next one
  }
};
</script>

<style lang="scss">
@use "@styles/components/story-form";
</style>
