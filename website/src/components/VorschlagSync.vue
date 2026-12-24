<template>
  <TurnStile
    v-if="waiting"
    ref="turnstile"
    appearance="interaction-only"
    wrapper-id="vorschlag-sync-turnstile"
    :site-key="TURNSTILE_SITE_KEY"
    @token="onToken"
    @error="onError"
  />
</template>

<script setup lang="ts">
import TurnStile from "@components/TurnStile.vue";
import { useTurnstile } from "@composables/useTurnstile.ts";
import { fromPayload } from "@lib/vorschlag/form.ts";
import { QUEUED_EVENT } from "@lib/vorschlag/offline.ts";
import { indexedDbStore, flushQueue, QUEUE_EMPTY_KEY, SYNC_TAG } from "@lib/vorschlag/queue.ts";
import { postSuggestion, queueResult } from "@lib/vorschlag/send.ts";
import { loadDraft, saveDraft } from "@lib/vorschlag/storage.ts";
import { createToastNotify } from "@stores/toastNotify.ts";
import { safeGet, safeSet } from "@utils/safeStorage.ts";
import { useEventListener } from "@vueuse/core";
import { TURNSTILE_SITE_KEY } from "astro:env/client";
import { onMounted, ref } from "vue";

/**
 * Sends the suggestions that waited for the connection (SPEC G4). Background Sync cannot do it alone: the captcha
 * token only exists in a page, so the service worker wakes a page (`SYNC_TAG` message) and this island sends.
 * It sends on `online`, on a page load and when something was queued. The widget mounts only while something waits.
 */
const waiting = ref(false);

// A token works once: after each send the widget issues the next one, and the next suggestion waits for it.
let tokenWaiter: ((value: string) => void) | undefined;
const nextToken = (): Promise<string> =>
  new Promise((resolve) => {
    tokenWaiter = resolve;
    setTimeout(() => resolve(""), 60_000);
  });
const {
  onError: onWidgetError,
  onToken,
  spend,
  token,
} = useTurnstile((fresh) => {
  if (tokenWaiter) {
    tokenWaiter(fresh);
    tokenWaiter = undefined;
  } else if (!backoff) void run();
});

// After a failed send (server down, rate limit) the next attempt waits; a new token alone must not restart it.
let backoff = false;
let backoffTimer: ReturnType<typeof setTimeout> | undefined;
const BACKOFF_MS = 60_000;
// Refused items that stay queued (their text had nowhere to go) are not sent again in this page.
const skipped = new Set<number>();
let retryStreak = 0;

/** One quiet notice when the queue cannot go (captcha blocked, server down): the visitor should not wonder. */
const notifyStuck = (): void => {
  createToastNotify({
    id: "vorschlag-stuck",
    status: "info",
    text: "Dein Vorschlag wartet noch. Ich versuch's später nochmal.",
    title: "Vorschlag wartet",
  });
};
const onError = (): void => {
  onWidgetError();
  notifyStuck();
};

// A second `online` event while one run is going must not send twice.
let running = false;

const run = async (): Promise<void> => {
  if (running || !navigator.onLine || !token.value) return;
  running = true;
  let sent = 0;
  let retried = false;
  const result = await flushQueue(indexedDbStore, async (item) => {
    if (skipped.has(item.id)) return "keep";
    const current = token.value || (await nextToken());
    if (!current) return "retry";
    // Deleted on /settings while this run waited for its token: it must not go out any more.
    if (!(await indexedDbStore.all()).some(({ id }) => id === item.id)) return "gone";
    const outcome = await postSuggestion(item.payload, current);
    spend();
    if (outcome.kind === "sent") sent += 1;
    const queued = queueResult(outcome);
    if (queued === "retry") retried = true;
    if (queued !== "failed") return queued;
    // Refused for good: it leaves the queue only once its text is safe in the draft, and never over a draft the
    // visitor has open right now. Otherwise it stays queued and the toast makes no promise about the text.
    if (loadDraft() === null && saveDraft(fromPayload(item.payload))) return "failed";
    skipped.add(item.id);
    return "keep";
  })
    .catch(() => undefined)
    .finally(() => (running = false));

  if (sent) {
    retryStreak = 0;
    createToastNotify({
      id: "vorschlag-sent",
      status: "success",
      text: "Danke! Ick kiek ma det an.",
      title: "Vorschlag is raus",
    });
  }
  if (result?.failed.length || result?.kept.length) {
    const saved = Boolean(result.failed.length);
    createToastNotify({
      actions: saved
        ? [
            {
              label: "Ansehen",
              onClick: () => void import("@lib/vorschlag/open.ts").then((m) => m.openVorschlag()),
            },
          ]
        : [],
      id: "vorschlag-failed",
      status: "error",
      text: saved
        ? "Dein Vorschlag konnte nicht verschickt werden. Deine Eingaben sind noch da."
        : "Ein Vorschlag konnte nicht verschickt werden.",
      title: "Nich jesendet",
    });
  }
  if (retried || result === undefined || result.broken) {
    retryStreak += 1;
    backoff = true;
    clearTimeout(backoffTimer);
    backoffTimer = setTimeout(() => (backoff = false), BACKOFF_MS);
    if (retryStreak === 3) notifyStuck();
  }
  window.dispatchEvent(new CustomEvent(QUEUED_EVENT)); // check() below and /settings read the queue again
};

/** Something happened that may let the queue go (connection back, page woke up): send now, or ask for a token. */
const kick = async (): Promise<void> => {
  await check();
  if (!waiting.value) return;
  backoff = false;
  if (token.value) void run();
  else spend();
};

const check = async (): Promise<void> => {
  // An unreadable store (blocked IndexedDB) looks like an empty queue on purpose: it is the same on every page of a
  // visitor with private-mode storage, and the form already warned when it could not queue (VorschlagForm finish).
  const items = await indexedDbStore.all().catch(() => []);
  waiting.value = items.some((item) => !skipped.has(item.id));
  if (items.length) return void safeSet(QUEUE_EMPTY_KEY, null);
  // Blocked storage never sets the flag, so such a visitor simply checks every time. Another tab may have queued
  // something since the read above: look once more after writing, and take the flag back if so.
  safeSet(QUEUE_EMPTY_KEY, "1");
  if ((await indexedDbStore.all().catch(() => [])).length) safeSet(QUEUE_EMPTY_KEY, null);
};

// Most visitors never queue anything: a page load opens IndexedDB only when the queue was not known to be empty.
onMounted(() => safeGet(QUEUE_EMPTY_KEY) !== "1" && void check());
useEventListener(navigator.serviceWorker, "message", (event: MessageEvent<{ tag?: string }>) => {
  if (event.data?.tag === SYNC_TAG) void kick();
});
useEventListener(window, "online", () => void kick());
useEventListener(window, QUEUED_EVENT, () => void check());
</script>
