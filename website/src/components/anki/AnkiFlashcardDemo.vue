<template>
  <div
    v-if="cards.length"
    class="c-anki-flashcard"
    role="group"
    aria-label="Übungskarte zum Ausprobieren"
  >
    <div class="deck">
      <div v-for="n in edges" :key="n" class="edge" :data-depth="n"></div>
      <div
        v-if="card"
        class="card"
        :data-state="flying === null ? undefined : 'flying'"
        :style="flightStyle"
      >
        <p class="count">Noch <b>{{ queue.length }}</b> heute</p>
        <div class="face">
          <p class="article">{{ card.article }}</p>
          <p class="word" lang="de">{{ card.title }}</p>
          <div v-if="open" class="answer">
            <p class="meaning">{{ card.meaning }}</p>
            <p class="example">„{{ card.example }}“</p>
          </div>
        </div>
        <div class="act">
          <p v-if="open">Wie gut hast du’s gewusst? Ab in den Kasten.</p>
          <span v-else-if="mounted" class="flip">
            <button
              ref="flipButton"
              type="button"
              class="c-button"
              data-variant="outline"
              @click="flip"
            >
              Antwort zeigen
            </button>
          </span>
        </div>
      </div>
      <div v-else class="card">
        <div class="done">
          <p class="headline">Fertig für heute.</p>
          <p>So läuft das jeden Tag. {{ tomorrow }} In der Lite sind’s {{ liteWords }} Wörter.</p>
          <span v-if="liteUrl" class="load">
            <a
              ref="doneLink"
              class="c-button"
              data-variant="primary center-icon xl soft"
              :href="liteUrl"
              data-lite
              data-track="Download Lite|demo-done"
              download
            >
              <component :is="DownloadIcon" width="18" height="18" aria-hidden="true" />
              <span>Lite kostenlos laden</span>
            </a>
          </span>
          <button ref="againButton" type="button" class="again" @click="restart">
            Nochmal von vorn
          </button>
        </div>
      </div>
    </div>

    <div class="box">
      <div v-for="(slot, k) in slots" :key="slot.type" class="compartment">
        <div class="sorted" :style="{ '--_cards': boxes[k] }"></div>
        <component
          :is="open ? 'button' : 'div'"
          :ref="(el: unknown) => (slotRefs[k] = el as HTMLElement | null)"
          class="front"
          :type="open ? 'button' : undefined"
          @click="open && rate(k)"
        >
          <template v-if="open">
            <b>{{ slot.label }}<span class="comma">, </span></b>
          </template>
          <span class="when">{{ slot.when }}</span>
        </component>
      </div>
    </div>

    <!-- In the server HTML, empty: it holds its room, so hydration moves nothing. -->
    <p class="say" :aria-live="mounted ? 'polite' : undefined">{{ mounted ? say : "" }}</p>
  </div>
</template>

<script setup lang="ts">
import { trackEvent } from "@utils/analytics";
import { computed, defineAsyncComponent, nextTick, onMounted, onUnmounted, ref } from "vue";

const DownloadIcon = defineAsyncComponent(() => import("virtual:icons/lucide/download"));

const props = defineProps<{
  cards: { article?: string | undefined; example: string; meaning: string; title: string }[];
  liteUrl?: string | undefined;
  /** Word count of the Lite, already formatted. */
  liteWords: string;
}>();

const slots = [
  { again: "gleich nochmal", label: "Nochmal", type: "again", when: "gleich" },
  { again: "morgen wieder", label: "Schwer", type: "hard", when: "morgen" },
  { again: "in 3 Tagen wieder", label: "Gut", type: "good", when: "in 3 Tagen" },
  { again: "in 1 Woche wieder", label: "Einfach", type: "easy", when: "in 1 Woche" },
];
// Centre of each compartment, seen from the middle of the box.
const FLIGHT_X = ["-37.5%", "-12.5%", "12.5%", "37.5%"];
const FLIGHT_MS = 420;

const all = () => props.cards.map((_, i) => i);
const queue = ref(all());
/** Cards rated „Nochmal“ that are back under the deck; they leave compartment 1 when they come up again. */
const again = ref(new Set<number>());
const boxes = ref([0, 0, 0, 0]);
const open = ref(false);
const flying = ref<number | null>(null);
const last = ref<{ slot: number; title: string } | null>(null);
// Without JavaScript the card shows the question only: no button, no hint.
const mounted = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

onMounted(() => (mounted.value = true));
onUnmounted(() => clearTimeout(timer));

const card = computed(() => props.cards[queue.value[0] ?? -1]);
const edges = computed(() => Math.max(0, Math.min(queue.value.length - 1, 2)));
const flightStyle = computed(() =>
  flying.value === null ? undefined : { "--_to": FLIGHT_X[flying.value] },
);
const tomorrow = computed(() =>
  (boxes.value[1] ?? 0) > 0
    ? "Morgen ist wieder eine dran."
    : "Die nächsten warten schon im Kasten.",
);
const say = computed(() => {
  if (!card.value) return "";
  if (last.value) return `„${last.value.title}“ siehst du ${slots[last.value.slot]?.again}.`;
  return open.value
    ? "Je besser du’s wusstest, desto später kommt die Karte wieder."
    : "Probier’s aus: umdrehen, dann einsortieren.";
});

const flipButton = ref<HTMLButtonElement | null>(null);
const doneLink = ref<HTMLAnchorElement | null>(null);
const againButton = ref<HTMLButtonElement | null>(null);
const slotRefs: (HTMLElement | null)[] = [];

// The pressed control disappears, so focus moves on. Never on page load.
const focus = async (target: () => HTMLElement | null | undefined) => {
  await nextTick();
  target()?.focus({ preventScroll: true });
};

function flip(): void {
  open.value = true;
  last.value = null;
  trackEvent("Anki", "Demo Flip", "anki-demo");
  void focus(() => slotRefs[0]);
}

function sort(k: number): void {
  const [current, ...rest] = queue.value;
  if (current === undefined) return;
  last.value = { slot: k, title: card.value?.title ?? "" };
  boxes.value[k] = (boxes.value[k] ?? 0) + 1;
  queue.value = k === 0 ? [...rest, current] : rest;
  if (k === 0) again.value.add(current);
  const next = queue.value[0];
  if (next !== undefined && again.value.delete(next)) boxes.value[0] = (boxes.value[0] ?? 1) - 1;
  open.value = false;
  flying.value = null;
  if (next === undefined) trackEvent("Anki", "Demo Done", "anki-demo");
  void focus(() => flipButton.value ?? doneLink.value ?? againButton.value);
}

function rate(k: number): void {
  if (flying.value !== null) return;
  trackEvent("Anki", "Demo Rate", slots[k]?.type ?? "");
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return sort(k);
  flying.value = k;
  timer = setTimeout(sort, FLIGHT_MS, k);
}

function restart(): void {
  queue.value = all();
  again.value.clear();
  boxes.value = [0, 0, 0, 0];
  last.value = null;
  void focus(() => flipButton.value);
}
</script>

<style lang="scss">
@use "@styles/components/anki-flashcard";
</style>
