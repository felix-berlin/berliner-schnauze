<template>
  <!-- No `c-` class: styled by the scope of the poll. -->
  <div class="result" :aria-busy="refreshing">
    <div class="columns">
      <div class="all">
        <h3 class="h" data-autofocus tabindex="-1">Wat sagen alle?</h3>
        <UsageDots
          :dots="result.matrix.map((usage, i) => ({ mine: i === ownIndex, usage }))"
          variant="matrix"
        />
        <ul class="legend">
          <li v-for="o in USAGE_OPTIONS" :key="o.value">
            <span class="swatch" aria-hidden="true" :data-usage="o.value" />
            <span class="name">
              {{ o.label }}
              <span v-if="own === o.value" class="mine">deine Stimme</span>
            </span>
            <span class="pct">{{ share(o.value) }} %</span>
          </li>
        </ul>
      </div>

      <div v-if="regions.length || ages.length" class="who">
        <h3 class="h">Wer sagt’s noch?</h3>
        <template v-for="g in groups" :key="g.id">
          <p v-if="g.rows.length" :id="`word-poll-${g.id}`" class="c-word-label">
            {{ g.label }}
          </p>
          <ul
            v-if="g.rows.length"
            class="rows"
            :data-group="g.id"
            :aria-labelledby="`word-poll-${g.id}`"
          >
            <li v-for="r in g.rows" :key="r.key">
              <span class="name">{{ r.label }}</span>
              <UsageDots :dots="rowDots(r.selbst)" variant="row" />
              <span class="pct">{{ r.selbst }} %</span>
            </li>
          </ul>
        </template>
        <p class="foot">1 Punkt = 5 % · nur Gruppen ab 10 Stimmen</p>
        <p v-if="unsynced" class="foot" role="status">Is jespeichert, Zahlen laden gleich nach.</p>
        <p v-else-if="stale" class="foot" role="status">Zahlen konnten nich aktualisiert werden.</p>
      </div>
    </div>

    <div class="mine-row">
      <p v-if="given.length" class="given">
        <b>Deine Angaben:</b> {{ given.join(" · ") }}
        <button class="c-link" type="button" @click="emit('change')">ändern</button>
      </p>
      <span class="trash">
        <Trash2 aria-hidden="true" height="16" width="16" />
        <button
          ref="trigger"
          class="c-link"
          :aria-expanded="confirming"
          aria-controls="word-poll-confirm"
          type="button"
          @click="askDelete"
        >
          Stimme und Angaben löschen
        </button>
      </span>
    </div>
    <div class="notice u-sr-only-empty" role="alert">
      <div v-if="deleteFailed" class="c-state" data-variant="error">
        <CircleAlert aria-hidden="true" height="18" width="18" />
        <span class="body">Löschen hat nich jeklappt. Versuch’s gleich nochmal.</span>
      </div>
    </div>
    <!-- Inline, so a plain element with role="alertdialog" instead of a native modal dialog: the page stays
         usable around it (SPEC 7.4), Esc and the focus return are handled below. -->
    <div
      v-if="confirming"
      id="word-poll-confirm"
      class="confirm"
      role="alertdialog"
      aria-labelledby="word-poll-confirm-title"
      aria-describedby="word-poll-confirm-text"
      @keydown.esc.stop="cancelDelete"
    >
      <p class="text">
        <b id="word-poll-confirm-title">Wirklich löschen?</b>
        <span id="word-poll-confirm-text">
          Deine Stimme und deine Angaben zu „{{ label }}“ werden entfernt. Dit lässt sich nich
          rückgängig machen.
        </span>
      </p>
      <div class="actions">
        <button
          ref="yes"
          class="c-button"
          data-variant="primary"
          :aria-busy="pending"
          :aria-describedby="online ? undefined : 'word-poll-offline'"
          :aria-disabled="pending || !online"
          type="button"
          @click="emit('remove')"
        >
          Ja, löschen
        </button>
        <button class="c-link" type="button" @click="cancelDelete">Abbrechen</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PollResult, Region } from "@lib/pollResult.ts";
import type { ProfileStep } from "@utils/wordFeedbackView";
import type { Area, Usage } from "payload-app/word-feedback";

import UsageDots, { type UsageDot } from "@components/UsageDots.vue";
import { USAGE_OPTIONS } from "@components/word-feedback/usageOptions";
import { MIN_GROUP, dotsFor } from "@lib/pollResult.ts";
import { CHOICES } from "@utils/wordFeedbackView";
import { AREA_NAMES, LOCALITY_NAMES } from "payload-app/word-feedback";
import CircleAlert from "virtual:icons/lucide/circle-alert";
import Trash2 from "virtual:icons/lucide/trash-2";
import { computed, nextTick, ref, useTemplateRef } from "vue";

/** Step C of the poll: the shares, the visitor's own answers and the delete confirmation. */
const props = defineProps<{
  answers: Partial<Record<ProfileStep, string | null>>;
  label: string;
  online: boolean;
  own: Usage | null;
  pending: boolean;
  refreshing: boolean;
  result: PollResult;
  /** The last refresh failed: the shown numbers may be old. */
  stale: boolean;
  /** Stored, but the totals were not read back yet. */
  unsynced: boolean;
}>();
const emit = defineEmits<{ change: []; remove: [] }>();
const deleteFailed = defineModel<boolean>("deleteFailed", { required: true });

const trigger = useTemplateRef<HTMLButtonElement>("trigger");
const yes = useTemplateRef<HTMLButtonElement>("yes");
const confirming = ref(false);

const ownIndex = computed(() => (props.own ? props.result.matrix.indexOf(props.own) : -1));
// A row: 20 dots, one per 5 %, the first dotsFor(share) filled.
const rowDots = (selbst: number): UsageDot[] =>
  Array.from({ length: 20 }, (_, i) => ({ filled: i < dotsFor(selbst) }));
const share = (u: Usage) =>
  props.result.shares[{ know: "kenn", never: "nie", say: "selbst" }[u] as "kenn"];
const labelOf = (key: string, list: { label: string; value: string }[]) =>
  list.find((o) => o.value === key)?.label ?? key;
const regionLabel: Record<Region, string> = { ost: "Ost", umland: "Umland", west: "West" };
// The server leaves small groups out already; hold the same line here.
const regions = computed(() => props.result.byRegion.filter((g) => g.n >= MIN_GROUP));
const ages = computed(() => props.result.byAge.filter((g) => g.n >= MIN_GROUP));
const groups = computed(() => [
  {
    id: "region",
    label: "„Sag ick selbst“ nach Wohnort",
    rows: regions.value.map((g) => ({
      key: g.key,
      label: regionLabel[g.key],
      selbst: g.selbst,
    })),
  },
  {
    id: "age",
    label: "„Sag ick selbst“ nach Alter",
    rows: ages.value.map((g) => ({
      key: g.key,
      label: labelOf(g.key, CHOICES.age),
      selbst: g.selbst,
    })),
  },
]);
const given = computed(() => {
  const a = props.answers;
  const area = a.area ? AREA_NAMES[a.area as Area] : null;
  const kiez = a.locality ? LOCALITY_NAMES[a.locality as keyof typeof LOCALITY_NAMES] : null;
  return [
    area ? (kiez ? `${area} (${kiez})` : area) : null,
    a.origin ? labelOf(a.origin, CHOICES.origin) : null,
    a.age ? labelOf(a.age, CHOICES.age) : null,
  ].filter((x): x is string => !!x);
});

// ---- delete
const askDelete = () => {
  deleteFailed.value = false;
  confirming.value = true;
  void nextTick(() => yes.value?.focus());
};
const cancelDelete = () => {
  if (props.pending) return;
  confirming.value = false;
  deleteFailed.value = false;
  void nextTick(() => trigger.value?.focus());
};
</script>
