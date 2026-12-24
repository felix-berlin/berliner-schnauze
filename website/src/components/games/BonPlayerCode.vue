<template>
  <section ref="root" class="c-bon-player-code" :aria-labelledby="`${uid}-title`">
    <h2 :id="`${uid}-title`" class="title">{{ title }}</h2>

    <div class="panel" :data-state="state === 'redeem' ? 'redeem' : undefined">
      <!-- Persistent live region: screen readers only announce changes to an existing one. -->
      <div class="u-sr-only" role="status" aria-live="polite" data-test="status">{{ status }}</div>

      <template v-if="state === 'success'">
        <p tabindex="-1" data-test="done">
          Dein Name und deine Ergebnisse sind jetzt auch hier.
          <template v-if="bestScore">Dein Rekord: {{ bestScore }} Punkte.</template>
        </p>
        <button
          class="c-button"
          data-variant="primary card"
          type="button"
          data-test="continue"
          @click="emit('play')"
        >
          Los jeht’s
        </button>
      </template>

      <template v-else-if="state === 'code' && code">
        <p class="code" role="img" :aria-label="spelled" tabindex="-1" data-test="code">
          <span v-for="block in code.split('-')" :key="block" class="block">{{ block }}</span>
        </p>
        <div class="actions">
          <button
            class="c-button"
            data-variant="card"
            type="button"
            data-test="copy-code"
            @click="copy('code')"
          >
            {{ copied === "code" ? COPIED.code : "Code kopieren" }}
          </button>
          <button
            class="c-textlink"
            data-variant="strong"
            type="button"
            data-test="copy-link"
            @click="copy('link')"
          >
            {{ copied === "link" ? COPIED.link : "Link kopieren" }}
          </button>
          <button
            class="c-textlink"
            data-variant="strong"
            type="button"
            data-test="qr-toggle"
            @click="toggleQr"
          >
            {{ qrSvg ? "QR-Code ausblenden" : "QR-Code zeigen" }}
          </button>
        </div>
        <p class="warning">
          <WarnIcon width="18" height="18" aria-hidden="true" />
          <span
            >Wer diesen Code hat, kann unter deinem Namen spielen. Schreib ihn dir auf und gib ihn
            nicht weiter.</span
          >
        </p>
        <figure v-if="qrSvg" class="figure">
          <!-- eslint-disable-next-line vue/no-v-html -- SVG generated locally from our own link -->
          <div
            class="qr"
            role="img"
            aria-label="QR-Code mit deinem Spielerlink"
            data-test="qr"
            v-html="qrSvg"
          />
          <figcaption>
            Mit dem Handy scannen, dann bist du dort gleich als {{ name }} drin.
          </figcaption>
        </figure>
      </template>

      <form v-else-if="state === 'redeem'" class="form" @submit.prevent="redeem(input)">
        <p v-if="playingAs" data-test="playing-as">
          Hier spielt schon {{ playingAs }}. Hol dir vorher dessen Code, sonst kommst du nicht mehr
          an die Ergebnisse.
        </p>
        <p v-else-if="lookupFailed" data-test="playing-as">
          Falls hier schon jemand spielt, hol dir vorher den Code dafür.
        </p>
        <p v-if="fromLink">Der Code kommt aus einem Link. Löse ihn nur ein, wenn es deiner ist.</p>
        <label :for="`${uid}-input`" class="label">Spielercode</label>
        <div class="row">
          <input
            :id="`${uid}-input`"
            v-model="input"
            class="c-input"
            type="text"
            placeholder="XXXX-XXXX-XXXX"
            autocomplete="off"
            autocapitalize="characters"
            spellcheck="false"
            :aria-invalid="wrong ? 'true' : undefined"
            :aria-describedby="`${uid}-hint ${uid}-error`"
          />
          <button
            class="c-button"
            data-variant="card"
            type="submit"
            data-test="submit"
            :disabled="pending || !input.trim()"
            :aria-disabled="locked ? 'true' : undefined"
          >
            Einlösen
          </button>
        </div>
      </form>

      <template v-else-if="state === 'none'">
        <p>
          Mit einem Spielercode nimmst du Namen und Ergebnisse mit. Oder holst sie zurück, wenn die
          Cookies weg sind.
        </p>
        <div class="actions">
          <button
            class="c-button"
            data-variant="card"
            type="button"
            data-test="get"
            :disabled="pending"
            @click="getCode"
          >
            Spielercode holen
          </button>
          <button
            class="c-textlink"
            data-variant="strong"
            type="button"
            data-test="show-redeem"
            @click="showRedeem"
          >
            Ich hab schon einen
          </button>
        </div>
      </template>

      <!-- Persistent assertive region (also the field's error description). -->
      <div :id="`${uid}-error`" aria-live="assertive" aria-atomic="true" data-test="error">
        <p v-if="error" class="error">
          <CircleAlertIcon aria-hidden="true" height="18" width="18" />
          <span>{{ error }}</span>
        </p>
      </div>

      <template v-if="state === 'redeem'">
        <span :id="`${uid}-hint`" class="hint">
          Groß und klein, Leerzeichen und Striche sind egal.
        </span>
        <button
          class="c-textlink"
          data-variant="quiet"
          type="button"
          data-test="back"
          @click="cancel"
        >
          Abbrechen
        </button>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  applyPlayerStats,
  createPlayerCode,
  fetchPlayerName,
  playerLink,
  redeemPlayerCode,
  takeRedeemCode,
} from "@services/bonPlayerApi.ts";
import { $bonStats } from "@stores/bonStats";
import { normalizeCode } from "@utils/bonPlayerCode.ts";
import { useTimeoutFn } from "@vueuse/core";
import { ANONYM } from "payload-app/bon-names";
import CircleAlertIcon from "virtual:icons/lucide/circle-alert";
import WarnIcon from "virtual:icons/lucide/triangle-alert";
import { computed, nextTick, onMounted, ref, useId } from "vue";

const props = defineProps<{ mode?: "none" | "redeem" }>();
/** `play`: „Los jeht’s“ after a redeemed code. */
const emit = defineEmits<{ close: []; play: [] }>();

const state = ref<"none" | "code" | "redeem" | "success">(
  props.mode === "redeem" ? "redeem" : "none",
);
const code = ref("");
const input = ref("");
const error = ref("");
const wrong = ref(false); // the code is wrong or malformed
const locked = ref(false); // the server said 429; stays until the form is left
const fromLink = ref(false);
const pending = ref(false);
const qrSvg = ref("");
const copied = ref<"" | "code" | "link">("");
const status = ref("");
const root = ref<HTMLElement>();
const uid = useId(); // the start can hold two forms
const name = ref("");
const welcomeName = ref("");
const bestScore = ref(0);
// Who plays here already: redeeming swaps the browser to the other player.
const playingAs = ref("");
const lookupFailed = ref(false);

const title = computed(() => {
  if (state.value === "code") return "Dein Spielercode";
  if (state.value === "redeem") return "Spielercode einlösen";
  if (state.value === "success")
    return welcomeName.value ? `Willkommen zurück, ${welcomeName.value}!` : "Willkommen zurück!";
  return "Auf einem anderen Gerät weiterspielen";
});
const spelled = computed(() =>
  code.value
    .split("-")
    .map((block) => [...block].join(" "))
    .join(", "),
);

// The focused button vanishes with its state, so move focus to the new state's first element.
async function focusOn(selector: string) {
  await nextTick();
  root.value?.querySelector<HTMLElement>(selector)?.focus();
}

function clearError() {
  error.value = "";
  wrong.value = false;
}

// Only a player with stored results answers, a 404 means none. A failed lookup warns in general terms.
async function loadPlayingAs() {
  lookupFailed.value = false;
  try {
    const player = await fetchPlayerName();
    if (!player) return;
    playingAs.value =
      player.name === ANONYM && player.tag ? `${ANONYM} #${player.tag}` : player.name;
  } catch (e) {
    console.warn("[bon] own name not loaded:", e);
    lookupFailed.value = true;
  }
}

function showRedeem() {
  state.value = "redeem";
  void loadPlayingAs();
  void focusOn("input");
}

function cancel() {
  clearError();
  locked.value = false;
  if (props.mode === "redeem") return emit("close");
  state.value = "none";
  void focusOn("[data-test=get]");
}

const getCode = async () => {
  if (pending.value) return;
  pending.value = true;
  clearError();
  try {
    code.value = await createPlayerCode();
    name.value = $bonStats.get().playerName || ANONYM;
    state.value = "code";
    void focusOn("[data-test=code]");
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    pending.value = false;
  }
};

const WRONG = "Den Code kenn ick nich. Schau noch mal genau hin.";

async function redeem(value: string) {
  if (locked.value || pending.value) return;
  clearError();
  const canonical = normalizeCode(value);
  if (!canonical) {
    // No server call for something that cannot be a code.
    wrong.value = true;
    error.value = WRONG;
    return;
  }
  pending.value = true;
  try {
    const stats = await redeemPlayerCode(canonical);
    applyPlayerStats(stats);
    // "Anonym" is no name to greet.
    welcomeName.value = stats.playerName && stats.playerName !== ANONYM ? stats.playerName : "";
    bestScore.value = stats.gamesPlayed > 0 ? stats.highScore : 0;
    state.value = "success";
    status.value = title.value;
    void focusOn("[data-test=done]");
  } catch (e) {
    const httpStatus = (e as { status?: number }).status;
    if (httpStatus === 429) {
      locked.value = true;
      error.value = "Zu ville Versuche. In 10 Minuten geht es wieder.";
    } else if (httpStatus === 404) {
      wrong.value = true;
      error.value = WRONG;
    } else error.value = e instanceof Error ? e.message : String(e);
  } finally {
    pending.value = false;
  }
}

async function toggleQr() {
  if (qrSvg.value) {
    qrSvg.value = "";
    return;
  }
  try {
    const { renderSVG } = await import("uqr");
    // The 12px white border is CSS padding on the 200px box; black on white in dark mode too.
    qrSvg.value = renderSVG(playerLink(code.value), {
      blackColor: "#000",
      border: 0,
      ecc: "M",
      whiteColor: "#fff",
    });
  } catch {
    error.value = "Der QR-Code klappt gerade nicht.";
  }
}

const COPIED = { code: "Code kopiert", link: "Link kopiert" };
// One timer: a second copy restarts it, and a newer message of another kind stays.
const { start: startReset } = useTimeoutFn(
  () => {
    if (copied.value && status.value === COPIED[copied.value]) status.value = "";
    copied.value = "";
  },
  2000,
  { immediate: false },
);

async function copy(what: "code" | "link") {
  try {
    await navigator.clipboard.writeText(what === "code" ? code.value : playerLink(code.value));
    copied.value = what;
    status.value = COPIED[what];
    startReset();
  } catch {
    error.value = "Kopieren hat nich jeklappt, nimm den Code von Hand.";
  }
}

onMounted(() => {
  const stored = takeRedeemCode();
  if (stored) {
    state.value = "redeem";
    fromLink.value = true;
    // Never redeem a link code unasked: a link from someone else would swap this browser to their player.
    input.value = stored;
    status.value = "Der Code kommt aus einem Link. Löse ihn nur ein, wenn es deiner ist.";
    void loadPlayingAs();
    void focusOn("input");
  } else if (props.mode === "redeem") {
    void loadPlayingAs();
    void focusOn("input");
  }
});
</script>

<style lang="scss">
@use "@styles/components/bon-player-code";
</style>
