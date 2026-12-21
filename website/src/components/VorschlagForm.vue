<template>
  <form
    ref="root"
    class="c-vorschlag-form"
    :data-view="view"
    :data-keyboard="keyboardOpen ? '' : undefined"
    :aria-busy="sending || undefined"
    novalidate
    data-track-content
    data-content-name="Word Suggest Form"
    data-content-piece="Wort einreichen"
    data-content-target="/wort-vorschlagen"
    @submit.prevent="submit"
    @focusin.once="captchaOn = true"
  >
    <header v-if="view === 'modal'" class="head">
      <h1 id="vorschlag-title" class="title">Wort vorschlagen</h1>
      <button type="button" class="close" aria-label="Schließen" @click="emit('close')">
        <IconX aria-hidden="true" width="22" height="22" />
      </button>
    </header>

    <div class="body">
      <p v-if="view === 'modal'" id="vorschlag-intro" class="intro">
        Fehlt ein Wort oder eine Redewendung? Schick es mir, ich prüfe jeden Vorschlag.
      </p>

      <div v-if="bar !== 'none'" class="bar" role="status">
        <IconHistory aria-hidden="true" width="18" height="18" />
        <p v-if="bar === 'draft'" class="text">Dein Entwurf von vorhin.</p>
        <p v-else class="text">
          Du hast noch einen Entwurf für <strong>{{ otherDraft?.word || "ein Wort" }}</strong>.
        </p>
        <button
          type="button"
          class="c-link"
          @click="bar === 'draft' ? discardDraft() : openDraft()"
        >
          {{ bar === "draft" ? "Leeren" : "Entwurf öffnen" }}
        </button>
      </div>

      <div v-if="showSummary" ref="summaryEl" class="summary" role="alert" tabindex="-1">
        <p class="title">{{ summaryTitle(errors) }}</p>
        <ul class="list">
          <li v-for="item in jumps" :key="item.id">
            <a :href="`#${item.id}`" @click.prevent="jumpTo(item.id)">{{ item.label }}</a>
          </li>
        </ul>
      </div>

      <VorschlagField
        id="vorschlag-word"
        label="Berliner Wort oder Redewendung"
        :hint="prefilled ? 'Aus deiner Suche übernommen.' : undefined"
        :error="errors.word"
      >
        <template #default="{ describedby, invalid }">
          <input
            id="vorschlag-word"
            ref="wordEl"
            v-model="form.word"
            class="c-input input"
            type="text"
            autocomplete="off"
            required
            :autofocus="!form.word"
            :maxlength="BERLINER_WORD_MAX"
            :aria-describedby="describedby"
            :aria-invalid="invalid"
          />
        </template>
      </VorschlagField>

      <div v-if="duplicate" class="duplicate" role="status">
        <IconInfo aria-hidden="true" width="20" height="20" />
        <div>
          <p>
            <strong>{{ duplicate.label }}</strong> steht schon im Wörterbuch. Eine weitere
            Bedeutung, einen Beispielsatz oder eine Korrektur schlägst du direkt auf der Wortseite
            vor, nicht hier.
          </p>
          <p class="small">Meintest du ein anderes Wort? Dann ändere einfach das Feld.</p>
        </div>
      </div>

      <div v-show="!duplicate" class="rest">
        <VorschlagField
          id="vorschlag-meaning"
          label="Bedeutung auf Hochdeutsch"
          :error="errors.meaning"
        >
          <template #default="{ describedby, invalid }">
            <input
              id="vorschlag-meaning"
              ref="meaningEl"
              v-model="form.meaning"
              class="c-input input"
              type="text"
              autocomplete="off"
              required
              :autofocus="Boolean(form.word) && !form.meaning"
              :maxlength="TRANSLATION_MAX"
              :aria-describedby="describedby"
              :aria-invalid="invalid"
            />
          </template>
        </VorschlagField>

        <section class="optional" aria-labelledby="vorschlag-optional-title">
          <h2 id="vorschlag-optional-title" class="title">Wenn du mehr weißt</h2>
          <p class="hint">Alles hier ist freiwillig. Du kannst auch gleich abschicken.</p>

          <VorschlagField id="vorschlag-example" label="Beispielsatz">
            <template #default="{ describedby }">
              <textarea
                id="vorschlag-example"
                v-model="form.example"
                class="c-textarea input"
                rows="2"
                :maxlength="SUGGESTED_EXAMPLE_MAX"
                :aria-describedby="describedby"
                placeholder="Wie sagt man das in Berlin? Ein ganzer Satz hilft am meisten."
              />
            </template>
          </VorschlagField>

          <BaseAccordion class="more">
            <AccordionItem
              :open="moreOpen"
              @toggle="moreOpen = ($event.target as HTMLDetailsElement).open"
            >
              <AccordionTrigger>
                <strong>Mehr zum Wort</strong> <small>Wortart, Schreibweisen, Herkunft …</small>
              </AccordionTrigger>
              <AccordionContent>
                <div class="group">
                  <p class="hint">Alles freiwillig. Was du weißt, spart mir Arbeit.</p>

                  <VorschlagField
                    id="vorschlag-spellings"
                    label="Andere Schreibweisen"
                    hint="Mehrere mit Komma trennen."
                  >
                    <template #default="{ describedby }">
                      <input
                        id="vorschlag-spellings"
                        v-model="form.spellings"
                        class="c-input input"
                        type="text"
                        autocomplete="off"
                        :aria-describedby="describedby"
                      />
                    </template>
                  </VorschlagField>

                  <VorschlagField id="vorschlag-origin" label="Herkunft oder Wissenswertes">
                    <template #default="{ describedby }">
                      <textarea
                        id="vorschlag-origin"
                        v-model="form.origin"
                        class="c-textarea input"
                        rows="2"
                        :maxlength="ORIGIN_MAX"
                        :aria-describedby="describedby"
                        placeholder="Woher kommt das Wort, wer sagt es, seit wann?"
                      />
                    </template>
                  </VorschlagField>

                  <VorschlagRows
                    v-model="form.meanings"
                    legend="Weitere Bedeutungen"
                    add-label="Bedeutung hinzufügen"
                    :max="ADDITIONAL_MEANING_MAX"
                  />
                  <VorschlagRows
                    v-model="form.examples"
                    legend="Weitere Beispielsätze"
                    add-label="Beispiel hinzufügen"
                    multiline
                    :max="ADDITIONAL_EXAMPLE_MAX"
                  />

                  <fieldset class="pills">
                    <legend class="legend">Wortart</legend>
                    <label v-for="type in WORD_TYPES" :key="type.key" class="pill">
                      <input
                        v-model="form.wordType"
                        type="radio"
                        name="vorschlag-wordtype"
                        :value="type.key"
                        @click="form.wordType === type.key && (form.wordType = '')"
                      />
                      <span>{{ type.label }}</span>
                    </label>
                  </fieldset>

                  <template v-if="form.wordType === 'noun'">
                    <fieldset class="pills">
                      <legend class="legend">Artikel</legend>
                      <label v-for="article in ARTICLES" :key="article" class="pill">
                        <input
                          v-model="form.article"
                          type="radio"
                          name="vorschlag-article"
                          :value="article"
                          @click="form.article === article && (form.article = '')"
                        />
                        <span>{{ article }}</span>
                      </label>
                    </fieldset>
                    <VorschlagField id="vorschlag-plural" label="Plural">
                      <template #default="{ describedby }">
                        <input
                          id="vorschlag-plural"
                          v-model="form.plural"
                          class="c-input input"
                          type="text"
                          autocomplete="off"
                          :maxlength="PLURAL_MAX"
                          :aria-describedby="describedby"
                        />
                      </template>
                    </VorschlagField>
                  </template>

                  <fieldset class="pills">
                    <legend class="legend">Themen</legend>
                    <label v-for="thema in shownThemen" :key="thema.slug" class="pill">
                      <input v-model="form.themen" type="checkbox" :value="thema.slug" />
                      <span>{{ thema.name }}</span>
                    </label>
                    <p v-if="themenFailed" class="hint" role="status">
                      Die Themen konnten nicht geladen werden.
                      <button type="button" class="c-link" @click="loadThemen">
                        Nochmal laden
                      </button>
                    </p>
                    <button
                      v-if="themen.length"
                      type="button"
                      class="c-link more-themen"
                      :aria-expanded="allThemen"
                      @click="allThemen = !allThemen"
                    >
                      {{ allThemen ? "Weniger Themen" : "Weitere Themen" }}
                    </button>
                  </fieldset>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              :open="sourcesOpen"
              @toggle="sourcesOpen = ($event.target as HTMLDetailsElement).open"
            >
              <AccordionTrigger>
                <strong>Quellen</strong> <small>Buch, Wörterbuch oder Webseite</small>
              </AccordionTrigger>
              <AccordionContent>
                <div class="group">
                  <!-- TODO(vorschlag): the hint says up to 3 sources (server limit); SPEC D2 wants 5, see suggestWordSchema.ts. -->
                  <SourcesField v-model="form.sources" plain :error="errors.sources" />
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              :open="aboutOpen"
              @toggle="aboutOpen = ($event.target as HTMLDetailsElement).open"
            >
              <AccordionTrigger>
                <strong>Über dich</strong> <small>{{
                  stored ? "Name und E-Mail sind gespeichert" : "Name, E-Mail"
                }}</small>
              </AccordionTrigger>
              <AccordionContent>
                <div class="group">
                  <p class="hint">
                    Nur für Rückfragen. Deine E-Mail-Adresse wird nicht veröffentlicht.
                  </p>
                  <div class="pair">
                    <VorschlagField id="vorschlag-name" label="Name">
                      <template #default="{ describedby }">
                        <input
                          id="vorschlag-name"
                          v-model="profile.name"
                          class="c-input input"
                          type="text"
                          autocomplete="name"
                          :maxlength="SUGGESTER_NAME_MAX"
                          :aria-describedby="describedby"
                        />
                      </template>
                    </VorschlagField>
                    <VorschlagField id="vorschlag-email" label="E-Mail" :error="errors.email">
                      <template #default="{ describedby, invalid }">
                        <input
                          id="vorschlag-email"
                          v-model="profile.email"
                          class="c-input input"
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
                    Name und E-Mail sind in diesem Browser gespeichert, damit du sie beim nächsten
                    Vorschlag nicht neu eingeben musst.
                    <button type="button" class="c-link" @click="forget">Vergessen</button>
                  </p>
                  <label v-else class="check">
                    <input v-model="remember" type="checkbox" />
                    <span>In diesem Browser merken</span>
                  </label>
                </div>
              </AccordionContent>
            </AccordionItem>
          </BaseAccordion>
        </section>

        <p class="privacy">
          Was mit deinen Angaben passiert, steht in der
          <a href="/datenschutz">Datenschutzerklärung</a>.
        </p>
      </div>

      <TurnStile
        v-if="captchaOn"
        ref="turnstile"
        appearance="interaction-only"
        wrapper-id="vorschlag-turnstile"
        :site-key="TURNSTILE_SITE_KEY"
        @token="onToken"
        @error="onError"
      />
    </div>

    <div class="actions">
      <p v-if="online" class="note">Nur Wort und Bedeutung sind nötig.</p>
      <p v-else class="note offline" role="status">
        <IconOffline aria-hidden="true" width="18" height="18" />Du bist offline. Dein Vorschlag
        wird gesendet, sobald du wieder online bist.
      </p>
      <div class="buttons">
        <a
          v-if="duplicate"
          class="c-button send"
          data-variant="primary"
          :href="`/wort/${duplicate.slug}`"
        >
          Zur Wortseite und dort ergänzen
        </a>
        <button
          v-else
          class="c-button send"
          data-variant="primary"
          type="submit"
          :disabled="sending"
          data-content-ignoreinteraction
        >
          <IconSpinner v-if="sending" class="spinner" aria-hidden="true" width="20" height="20" />
          {{ sending ? "Wird gesendet" : "Vorschlag senden" }}
        </button>
        <button
          v-if="view === 'modal' && !duplicate"
          type="button"
          class="c-link cancel"
          @click="emit('close')"
        >
          Abbrechen
        </button>
      </div>
    </div>
  </form>
</template>

<script lang="ts">
// The topics are the same for every open of the dialog on a page: fetched once, kept here.
let themenCache: { name: string; slug: string }[] = [];
</script>

<script setup lang="ts">
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  BaseAccordion,
} from "@components/accordion";
import SourcesField from "@components/SourcesField.vue";
import TurnStile from "@components/TurnStile.vue";
import VorschlagField from "@components/VorschlagField.vue";
import VorschlagRows from "@components/VorschlagRows.vue";
import { useContentTracking } from "@composables/useContentTracking";
import { useTurnstile } from "@composables/useTurnstile.ts";
import { createDuplicateCheck, type Known } from "@lib/vorschlag/duplicate.ts";
import {
  ARTICLES,
  emptyForm,
  type Errors,
  type FieldKey,
  type VorschlagForm,
  type VorschlagProfile,
  summaryTitle,
  toPayload,
  validate,
  WORD_TYPES,
} from "@lib/vorschlag/form.ts";
import { enqueue } from "@lib/vorschlag/offline.ts";
import { closeVorschlag, openVorschlag, SURFACE, TOAST_ID } from "@lib/vorschlag/open.ts";
import { postSuggestion } from "@lib/vorschlag/send.ts";
import {
  clearDraft,
  decideStart,
  forgetProfile,
  loadDraft,
  loadProfile,
  saveDraft,
  saveProfile,
} from "@lib/vorschlag/storage.ts";
import { suggestWords } from "@lib/wordSuggest.ts";
import { createToastNotify } from "@stores/toastNotify.ts";
import { trackEvent } from "@utils/analytics";
import { captchaWaitToast } from "@utils/captchaToast.ts";
import { vtDone } from "@utils/viewTransition.ts";
import { useDebounceFn, useEventListener, useOnline } from "@vueuse/core";
import { TURNSTILE_SITE_KEY } from "astro:env/client";
import {
  ADDITIONAL_EXAMPLE_MAX,
  ADDITIONAL_MEANING_MAX,
  BERLINER_WORD_MAX,
  ORIGIN_MAX,
  PLURAL_MAX,
  SUGGESTED_EXAMPLE_MAX,
  SUGGESTER_MAIL_MAX,
  SUGGESTER_NAME_MAX,
  TRANSLATION_MAX,
} from "payload-app/submission-limits";
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  toRaw,
  watch,
} from "vue";

const {
  thema = "",
  view,
  word = "",
} = defineProps<{
  /** Topic slug to preselect (from a topic page). */
  thema?: string;
  view: "modal" | "seite";
  /** Search term or `?wort=` for the word field. */
  word?: string;
}>();
const emit = defineEmits<{ close: [] }>();

const IconX = defineAsyncComponent(() => import("virtual:icons/lucide/x"));
const IconHistory = defineAsyncComponent(() => import("virtual:icons/lucide/history"));
const IconInfo = defineAsyncComponent(() => import("virtual:icons/lucide/info"));
const IconOffline = defineAsyncComponent(() => import("virtual:icons/lucide/wifi-off"));
const IconSpinner = defineAsyncComponent(() => import("virtual:icons/lucide/loader-circle"));

const root = ref<HTMLFormElement | null>(null);
useContentTracking(root);
const wordEl = ref<HTMLInputElement | null>(null);
const meaningEl = ref<HTMLInputElement | null>(null);
const summaryEl = ref<HTMLElement | null>(null);

// Start: draft or prefill (SPEC G2).
const start = decideStart(word, loadDraft());
const form = reactive<VorschlagForm>(structuredClone(start.form));
if (thema && start.bar !== "draft") form.themen = [thema];
const bar = ref(start.bar);
const otherDraft = ref(start.draft);
const prefilled = ref(Boolean(word.trim()) && start.bar !== "draft");

const saved = loadProfile();
const profile = reactive<VorschlagProfile>({ email: saved?.email ?? "", name: saved?.name ?? "" });
const stored = ref(Boolean(saved));
const remember = ref(true);

// Sections open by themselves when a preselected topic or an error needs them.
const moreOpen = ref(Boolean(thema) || hasMore(form));
const sourcesOpen = ref(form.sources.length > 0);
const aboutOpen = ref(false);

function hasMore(f: VorschlagForm): boolean {
  return Boolean(
    f.spellings ||
    f.origin ||
    f.meanings.length ||
    f.examples.length ||
    f.wordType ||
    f.themen.length,
  );
}

// --- Topics for the pills, loaded once the section is needed.
const themen = ref<{ name: string; slug: string }[]>(themenCache);
const allThemen = ref(false);
const themenFailed = ref(false);
let themenLoading = false;
const loadThemen = async (): Promise<void> => {
  if (themenLoading || themen.value.length) return;
  themenLoading = true;
  try {
    const res = await fetch("/api/vorschlag-options");
    if (!res.ok) throw new Error(String(res.status));
    themen.value = themenCache = ((await res.json()) as { themen: typeof themen.value }).themen;
    themenFailed.value = false;
  } catch {
    // The form works without the pills; the next time "Mehr zum Wort" opens it asks again.
    themenFailed.value = true;
  } finally {
    themenLoading = false;
  }
};
watch(moreOpen, (open) => open && void loadThemen(), { immediate: true });
const shownThemen = computed(() =>
  allThemen.value ? themen.value : themen.value.filter((t) => form.themen.includes(t.slug)),
);

// --- Draft: saved on every input, debounced; also when the form goes away (closing never asks).
// After a send the form is not a draft any more, even though the modal still holds its values while it closes.
let sentOff = false;
const persist = useDebounceFn(() => !sentOff && saveDraft(form), 400);
watch(
  form,
  () => {
    sentOff = false;
    void persist();
  },
  { deep: true },
);
onUnmounted(() => !sentOff && saveDraft(form));

// Back to an empty form: not `start.form`, which is the old draft when one was found at load. The topic the link
// preselected stays unless `extra` clears it.
const resetForm = (extra: Partial<VorschlagForm> = {}): void => {
  Object.assign(form, emptyForm(), { themen: thema ? [thema] : [], ...extra });
  bar.value = "none";
  prefilled.value = false;
  errors.value = {};
};
const discardDraft = (): void => {
  resetForm();
  clearDraft();
  void nextTick(() => wordEl.value?.focus());
};
const openDraft = (): void => {
  if (!otherDraft.value) return;
  Object.assign(form, structuredClone(toRaw(otherDraft.value)));
  bar.value = "draft";
  prefilled.value = false;
};

// --- Duplicate check (SPEC G1): the word field looks the typed word up against the search.
const duplicate = ref<Known | null>(null);
const check = createDuplicateCheck(
  async (term) => (await suggestWords(term, "", 10)).map(({ label, slug }) => ({ label, slug })),
  (hit) => {
    if (hit?.slug === duplicate.value?.slug) return;
    void vtDone(async () => {
      duplicate.value = hit;
      await nextTick();
    });
  },
);
watch(
  () => form.word,
  (value) => check.input(value),
  { immediate: true },
);
onUnmounted(check.cancel);

// --- Validation: on submit, then live per field.
const errors = ref<Errors>({});
const submitted = ref(false);
const showSummary = computed(() => submitted.value && Object.keys(errors.value).length > 0);
watch([form, profile], () => {
  if (submitted.value) errors.value = validate(form, profile);
});

const FIELDS: Record<FieldKey, { id: string; label: string }> = {
  email: { id: "vorschlag-email", label: "E-Mail" },
  meaning: { id: "vorschlag-meaning", label: "Bedeutung auf Hochdeutsch" },
  sources: { id: "vorschlag-sources", label: "Quellen" },
  word: { id: "vorschlag-word", label: "Berliner Wort oder Redewendung" },
};
const jumps = computed(() => (Object.keys(errors.value) as FieldKey[]).map((key) => FIELDS[key]));
const jumpTo = (id: string): void => {
  const target =
    document.getElementById(id) ??
    root.value?.querySelector<HTMLElement>(`[id^="${id}"], .c-sources-field input`);
  target?.focus();
};

// --- Sending.
const online = useOnline();
const sending = ref(false);
const captchaOn = ref(false);
const { failed: captchaFailed, onError, onToken, spend, token: turnstileToken } = useTurnstile();

const submit = async (): Promise<void> => {
  if (sending.value) return;
  submitted.value = true;
  errors.value = validate(form, profile);
  if (Object.keys(errors.value).length) {
    if (errors.value.email) aboutOpen.value = true;
    if (errors.value.sources) sourcesOpen.value = true;
    await nextTick();
    summaryEl.value?.focus();
    return;
  }

  const payload = toPayload(form, profile);
  if (!online.value) return void (await finish("queued", () => enqueue(payload)));

  if (!turnstileToken.value) {
    createToastNotify(captchaWaitToast(captchaFailed.value));
    return;
  }
  sending.value = true;
  let outcome: Awaited<ReturnType<typeof postSuggestion>>;
  try {
    outcome = await postSuggestion(payload, turnstileToken.value);
  } finally {
    sending.value = false;
    spend();
  }

  if (outcome.kind === "sent") return void (await finish("sent"));
  // The request never arrived: treat it like offline, nothing is lost.
  if (outcome.kind === "network") return void (await finish("queued", () => enqueue(payload)));
  // A refused suggestion (400) will not pass on a second try: say what the server said and offer no retry.
  const refused = outcome.kind === "refused";
  createToastNotify({
    actions: refused ? [] : [{ label: "Nochmal versuchen", onClick: () => void submit() }],
    id: TOAST_ID,
    status: "error",
    text: `${(refused && outcome.message) || "Dein Vorschlag konnte nicht verschickt werden."} Deine Eingaben sind noch da.`,
    title: "Nich jesendet",
    transitionName: SURFACE,
  });
};

const again = (): void => {
  if (view === "modal") void openVorschlag({ fromToast: true });
  else wordEl.value?.focus();
};

const finish = async (
  kind: "queued" | "sent",
  beforeToast?: () => Promise<void>,
): Promise<void> => {
  try {
    await beforeToast?.();
  } catch {
    // The browser would not keep it (IndexedDB blocked): the form stays as it is, nothing is lost.
    createToastNotify({
      id: TOAST_ID,
      status: "error",
      text: "Dein Vorschlag konnte nicht zwischengespeichert werden. Schick ihn ab, sobald du wieder online bist. Deine Eingaben sind noch da.",
      title: "Nich jesendet",
      transitionName: SURFACE,
    });
    return;
  }
  sentOff = true;
  clearDraft();
  const keep = remember.value || stored.value;
  if (keep) saveProfile(profile);
  stored.value = Boolean(profile.name.trim() || profile.email.trim()) && keep;
  trackEvent("Form", "Send", "Word Suggestion");

  const toast = () =>
    createToastNotify(
      kind === "sent"
        ? {
            actions: [{ label: "Noch ein Wort", onClick: again }],
            id: TOAST_ID,
            status: "success",
            text: "Danke! Ick kiek ma det an.",
            title: "Vorschlag is raus",
            transitionName: SURFACE,
          }
        : {
            id: TOAST_ID,
            status: "info",
            text: "Ich schicke ihn ab, sobald du wieder online bist.",
            title: "Vorschlag wartet",
            transitionName: SURFACE,
          },
    );

  if (view === "modal") {
    await closeVorschlag({ toToast: toast });
    return;
  }
  resetForm({ themen: [] });
  submitted.value = false;
  toast();
  await nextTick();
  wordEl.value?.focus();
};

const forget = (): void => {
  forgetProfile();
  profile.name = "";
  profile.email = "";
  stored.value = false;
  remember.value = true;
};

// --- Mobile keyboard: the sticky action row stays at the form's end while the keyboard is open (SPEC G1).
const keyboardOpen = ref(false);
onMounted(() => {
  const vv = window.visualViewport;
  if (!vv) return;
  useEventListener(vv, "resize", () => {
    keyboardOpen.value = window.innerHeight - vv.height > 150;
  });
  // The page has no dialog to focus the field for it.
  if (view === "seite") void nextTick(() => (form.word ? meaningEl.value : wordEl.value)?.focus());
});
</script>

<style lang="scss">
@use "@styles/components/vorschlag-form";
</style>
