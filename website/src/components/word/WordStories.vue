<template>
  <div ref="root" class="c-word-stories">
    <ContributeForm type="story" :word="word" :prompt="prompt" />

    <div v-if="!formOpen" class="prompt">
      <BerlinerBaer :size="72" mood="point" />
      <div class="question">
        <p class="c-word-label">Frage der Woche</p>
        <p class="text">{{ prompt }}</p>
      </div>
      <button
        class="c-button ask"
        data-variant="outline"
        type="button"
        data-contribute="story"
        aria-expanded="false"
        @click="openContributeForm('story')"
      >
        <MessageCircle aria-hidden="true" class="icon" height="18" width="18" />
        Erzähl’s
      </button>
    </div>

    <p v-if="total === 0 && !formOpen" class="empty">
      Noch keene Jeschichte zu „{{ label }}“. Erzähl du die erste!
    </p>

    <div v-if="pending.length" class="own-list">
      <OwnStory
        v-for="p in pending"
        :id="String(p.id)"
        :key="p.id"
        :at="p.at"
        :edit-key="p.editKey"
        :text="p.text"
        @deleted="dropPending(p.id)"
        @updated="(text) => updatePending(p.id, text)"
      />
    </div>

    <ol
      v-if="items.length"
      :id="`${uid}-list`"
      ref="list"
      class="list"
      :data-collapsed="!expanded || undefined"
    >
      <template v-for="(s, i) in shown" :key="s.id">
        <li v-if="olderLoaded && i === olderFrom" class="older" role="separator">
          {{ olderLoaded }} ältere Jeschichten mitjeladen
        </li>
        <li
          :id="`story-${s.id}`"
          class="item"
          :data-linked="linked === s.id || undefined"
          :data-narrow-hidden="(!expanded && i >= 1) || undefined"
          :tabindex="i === limit || linked === s.id ? -1 : undefined"
        >
          <p v-if="linked === s.id" class="linked-label">Verlinkte Jeschichte</p>
          <blockquote class="quote">„{{ s.text }}“</blockquote>
          <div class="meta">
            <span class="by">{{ meta(s) }}</span>
            <button
              class="reply-btn"
              type="button"
              :aria-controls="`${uid}-reply-${s.id}`"
              :aria-expanded="replying === s.id"
              @click="toggleReply(s)"
            >
              <CornerDownRight aria-hidden="true" height="16" width="16" />
              Antworten
            </button>
            <span class="reactions" role="group" aria-label="Reaktionen">
              <button
                v-for="r in REACTIONS"
                :key="r.value"
                class="c-reaction"
                data-variant="pill vote"
                type="button"
                :aria-disabled="!online || busy.has(s.id)"
                :aria-label="`${r.label}, ${count(s, r.value)}`"
                :aria-pressed="mine[s.id] === r.value"
                @click="react(s, r.value)"
              >
                {{ r.label }} <b class="count">{{ count(s, r.value) }}</b>
              </button>
            </span>
            <StoryMenu
              :reported="reported.includes(s.id)"
              :story-id="s.id"
              @copy="copyLink(s)"
              @report="openReport(s)"
            />
          </div>
          <StoryReplies
            :replies="s.replies ?? []"
            :reported="reported"
            :reporting="reporting"
            @copy="copyLink(s)"
            @report="openReport($event)"
          >
            <template #form="{ reply }">
              <StoryForm
                mode="report"
                :story-id="reply.id"
                @cancel="closeReport(reply, s)"
                @done="onReported(reply)"
              />
            </template>
          </StoryReplies>
          <div v-if="replying === s.id" :id="`${uid}-reply-${s.id}`" class="reply-form">
            <StoryForm mode="reply" :story-id="s.id" @cancel="closeReply(s)" />
          </div>
          <StoryForm
            v-if="reporting === s.id"
            mode="report"
            :story-id="s.id"
            @cancel="closeReport(s)"
            @done="onReported(s)"
          />
        </li>
      </template>
    </ol>

    <!-- More stories load below the ones shown: two placeholders in the real list grid (skeleton SPEC §6). -->
    <SkScope :busy="loading" label="Weitere Jeschichten laden …">
      <template #skeleton>
        <ol class="list">
          <li v-for="n in 2" :key="n" class="item">
            <SkLines :n="3" last="44%" />
            <div class="meta"><SkDot :size="24" /><SkText w="14ch" inline /></div>
          </li>
        </ol>
      </template>
    </SkScope>

    <p v-if="gone" class="note">Die verlinkte Jeschichte jibt’s nich mehr.</p>
    <p v-if="!online && items.length" class="note">{{ OFFLINE_HINT }}</p>
    <p v-if="ownFailed" class="note">Deine eijenen Jeschichten konnten nich jeladen werden.</p>
    <p class="note u-sr-only-empty" role="status">{{ note }}</p>

    <button
      v-if="(!expanded && items.length > limit) || hasMore"
      class="all"
      type="button"
      :aria-busy="loading"
      :aria-controls="`${uid}-list`"
      :aria-expanded="expanded"
      @click="expand"
    >
      {{ loading ? "Lade …" : `Alle ${total} Jeschichten lesen` }}
    </button>

    <p class="foot">Jede Jeschichte wird vor der Veröffentlichung jeprüft.</p>
  </div>
</template>

<script setup lang="ts">
import type { OwnStory as OwnStoryEntry } from "@lib/ownStories.ts";

import BerlinerBaer from "@components/kalle/BerlinerBaer.vue";
import SkDot from "@components/sk/SkDot.vue";
import SkLines from "@components/sk/SkLines.vue";
import SkScope from "@components/sk/SkScope.vue";
import SkText from "@components/sk/SkText.vue";
import ContributeForm from "@components/word/ContributeLazy.vue";
import OwnStory from "@components/word/OwnStory.vue";
import StoryForm from "@components/word/StoryForm.vue";
import StoryMenu from "@components/word/StoryMenu.vue";
import StoryReplies from "@components/word/StoryReplies.vue";
import { useGuardedAction } from "@composables/useGuardedAction.ts";
import { BEZIRK_NAMES } from "@lib/bezirkNames.ts";
import { OFFLINE_HINT } from "@lib/offlineHint.ts";
import { forgetOwnStory, ownStories, updateOwnStoryText } from "@lib/ownStories.ts";
import { readReported, rememberReported } from "@lib/reportedStories.ts";
import { agoLabel, type Reply, type Story } from "@lib/story.ts";
import { resolveStoryHash } from "@lib/storyHash.ts";
import { useStore } from "@nanostores/vue";
import { openContributeForm, openForm } from "@stores/contribute.ts";
import { createToastNotify } from "@stores/toastNotify.ts";
import { reportError } from "@utils/reportError.ts";
import { useEventListener, useMediaQuery } from "@vueuse/core";
import CornerDownRight from "virtual:icons/lucide/corner-down-right";
import MessageCircle from "virtual:icons/lucide/message-circle";
import { computed, nextTick, onMounted, reactive, ref, useId, useTemplateRef } from "vue";

const props = defineProps<{
  /** The word as written ("Schrippe"), for the gap text. */
  label: string;
  initial: { featured: null | Story; items: Story[]; total: number };
  /** "Frage der Woche". */
  prompt: string;
  /** Slug of the word. */
  word: string;
}>();

const FAILED = "Ditt hat nich jeklappt.";
const MAX_PAGES = 25;
const REACTIONS = [
  { label: "Jenau!", value: 1 },
  { label: "Kenn ick anders", value: -1 },
] as const;

const uid = useId();
const { busy, online, run } = useGuardedAction();
const $open = useStore(openForm);
const formOpen = computed(() => $open.value === "story");
const list = useTemplateRef<HTMLElement>("list");
const root = useTemplateRef<HTMLElement>("root");

const items = ref<Story[]>(props.initial.items.map((s) => ({ ...s })));
const total = props.initial.total;
const featuredId = props.initial.featured?.id;
// Page 1 came with the page; the featured story is counted in `total` but never in the list.
const hasMore = ref(total - (props.initial.featured ? 1 : 0) > items.value.length);
let page = 1;

// Stories this device reported (read after mount: storage is not part of the server markup) and the one whose report
// form is open.
const reported = ref<string[]>([]);
const reporting = ref<null | string>(null);
const replying = ref<null | string>(null);

// `#story-<id>` link: the marked story, the count of older ones loaded to reach it (the separator sits above the first
// of them), and the notice when it is gone.
const LINK_MARK_MS = 3000;
const linked = ref<null | string>(null);
const olderLoaded = ref(0);
const olderFrom = ref(0);
const gone = ref(false);

const mine = reactive<Record<string, -1 | 0 | 1>>({});
// Own stories still in review: from `/mine` (server, any device state) with the edit key and sending time of this
// device when it holds them (`ownStories`, 5 minutes).
type Pending = { at?: number; editKey?: string; id: number; text: string };
const pending = ref<Pending[]>([]);
const note = ref("");
const ownFailed = ref(false);

// The query only counts once mounted: setup() already sees the client value, which would differ from the server
// markup (two stories).
// The "word-page" breakpoint (768px) of the page shell also hides the second story before hydration
// (objects/_word-v18.scss). wortseite-v22 SPEC §6: mobile 1 story, tablet and up 2.
const NARROW = "(width < 48rem)";
const narrow = useMediaQuery(NARROW);
const mounted = ref(false);
const mobile = computed(() => mounted.value && narrow.value);
const limit = computed(() => (mobile.value ? 1 : 2));
const expanded = ref(false);
const loading = ref(false);
const shown = computed(() => (expanded.value ? items.value : items.value.slice(0, limit.value)));

// Stories the visitor reacted to since the page loaded: a late `/mine` answer must not overwrite them.
const touched = new Set<string>();

onMounted(async () => {
  mounted.value = true;
  reported.value = readReported();
  followHash().catch(reportError);
  try {
    const res = await fetch(`/api/stories/mine?word=${encodeURIComponent(props.word)}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`[stories] mine -> ${res.status}`);
    const data = (await res.json()) as {
      pending?: { id: number; text: string }[];
      reactions?: Record<string, -1 | 1>;
    };
    for (const [id, vote] of Object.entries(data.reactions ?? {})) {
      if (!touched.has(id)) mine[id] = vote;
    }
    const keys = ownStories();
    const fromServer: Pending[] = (data.pending ?? []).map((p) => {
      const key = keys.find((k) => k.id === String(p.id));
      return Object.assign({}, p, key ? { at: key.at, editKey: key.editKey } : {});
    });
    // A story sent while the answer was on its way is already in the list.
    pending.value = [
      ...pending.value,
      ...fromServer.filter((p) => !pending.value.some((q) => q.id === p.id)),
    ];
  } catch (error) {
    // Own state is a convenience: without it nothing is pressed and no chip shows, but the visitor is told.
    ownFailed.value = true;
    reportError(error);
  }
});

const TOAST = { position: "bottom-right", timeout: 4000 } as const;

const copyLink = async (s: Story): Promise<void> => {
  try {
    await navigator.clipboard.writeText(`${location.origin}${location.pathname}#story-${s.id}`);
    createToastNotify({ ...TOAST, message: "Link zur Jeschichte kopiert", status: "success" });
  } catch (error) {
    reportError(error);
    createToastNotify({ ...TOAST, message: "Link konnte nich kopiert werden.", status: "error" });
  }
};

const openReport = (target: Pick<Reply | Story, "id">): void => {
  reporting.value = target.id;
};

// The focus goes back to the menu button of the story or reply the form belonged to.
const closeReport = async (target: Pick<Reply | Story, "id">, story?: Story): Promise<void> => {
  reporting.value = null;
  await nextTick();
  const host = story ? `#reply-${target.id}` : `#story-${target.id}`;
  document.querySelector<HTMLElement>(`${host} button[aria-haspopup]`)?.focus();
};

// The status of the form stays until the visitor leaves the page; the menu reads "Jemeldet" from now on.
const onReported = (target: Pick<Reply | Story, "id">): void => {
  rememberReported(target.id);
  reported.value = [...reported.value, target.id];
};

const toggleReply = (s: Story): void => {
  replying.value = replying.value === s.id ? null : s.id;
};

const closeReply = async (s: Story): Promise<void> => {
  replying.value = null;
  await nextTick();
  document.querySelector<HTMLElement>(`#story-${s.id} .reply-btn`)?.focus();
};

const dropPending = (id: number): void => {
  forgetOwnStory(String(id));
  pending.value = pending.value.filter((p) => p.id !== id);
};

const updatePending = (id: number, text: string): void => {
  updateOwnStoryText(String(id), text);
  pending.value = pending.value.map((p) => (p.id === id ? Object.assign({}, p, { text }) : p));
};

// A story the form just sent shows at the top at once, with its edit window (and without waiting for a reload).
useEventListener(globalThis.window, "bs:story-sent", (event: Event) => {
  const { at, editKey, id, text } = (event as CustomEvent<OwnStoryEntry>).detail;
  if (pending.value.some((p) => String(p.id) === id)) return;
  pending.value = [{ at, editKey, id: Number(id), text }, ...pending.value];
});

// Loads pages until the linked story is in the list, then shows, focuses and marks it for a moment.
const followHash = async (): Promise<void> => {
  const id = resolveStoryHash(location.hash);
  if (!id) return;
  if (location.hash.startsWith("#kommentar-")) history.replaceState(null, "", `#story-${id}`);
  const first = items.value.length;
  let loadFailed = false;
  while (!items.value.some((s) => s.id === id) && hasMore.value && page < MAX_PAGES) {
    loading.value = true;
    // oxlint-disable-next-line no-await-in-loop -- pages depend on each other (`hasMore`)
    const ok = await loadPage();
    loading.value = false;
    if (!ok) {
      loadFailed = true;
      break;
    }
  }
  const index = items.value.findIndex((s) => s.id === id);
  if (index < 0) {
    // A failed page says nothing about the story: only a complete walk may call it gone.
    if (loadFailed) note.value = FAILED;
    // The featured story sits in the head of the card, not in this list.
    else if (id !== featuredId) gone.value = true;
    await nextTick();
    root.value?.scrollIntoView({ block: "start" });
    return;
  }
  if (items.value.length > first) {
    olderLoaded.value = items.value.length - first;
    olderFrom.value = first;
  }
  if (index >= limit.value || olderLoaded.value) expanded.value = true;
  linked.value = id;
  await nextTick();
  const el = document.getElementById(`story-${id}`);
  el?.focus({ preventScroll: true });
  el?.scrollIntoView({ block: "center" });
  setTimeout(() => {
    if (linked.value === id) linked.value = null;
  }, LINK_MARK_MS);
};

const meta = (s: Story): string =>
  [
    s.name || "aus der Community",
    s.bezirk && BEZIRK_NAMES[s.bezirk] ? `aus ${BEZIRK_NAMES[s.bezirk]}` : "",
    // Relative to "now": only after mount, so the server markup and the hydrated one cannot differ at a day boundary.
    mounted.value ? agoLabel(s.createdAt) : "",
  ]
    .filter(Boolean)
    .join(" · ");

const count = (s: Story, value: -1 | 1): number => (value === 1 ? s.jenau : s.anders);

// Never below 0: the page is cached for a minute, so a count can be older than the visitor's own reaction.
const shift = (s: Story, vote: number, by: 1 | -1): void => {
  if (vote === 1) s.jenau = Math.max(0, s.jenau + by);
  if (vote === -1) s.anders = Math.max(0, s.anders + by);
};

const react = async (s: Story, value: -1 | 1): Promise<void> => {
  await run(s.id, () => toggleVote(s, value));
};

const toggleVote = async (s: Story, value: -1 | 1): Promise<void> => {
  const before = { anders: s.anders, jenau: s.jenau, mine: mine[s.id] ?? 0 };
  const next = before.mine === value ? 0 : value;
  touched.add(s.id);
  shift(s, before.mine, -1);
  shift(s, next, 1);
  mine[s.id] = next;
  note.value = "";
  const rollback = (message: string): void => {
    s.jenau = before.jenau;
    s.anders = before.anders;
    mine[s.id] = before.mine;
    note.value = message;
  };
  try {
    const res = await fetch("/api/comment-votes", {
      body: JSON.stringify({ commentId: Number(s.id), value: next }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    if (res.ok) {
      const data = (await res.json()) as { downvotes: number; myVote: -1 | 0 | 1; upvotes: number };
      s.jenau = data.upvotes;
      s.anders = data.downvotes;
      mine[s.id] = data.myVote;
    } else {
      // The server's German text (rate limit, gone story) when it sent one; only server faults go to the log.
      const body = (await res.json().catch(() => null)) as null | { error?: string };
      if (res.status >= 500) reportError(new Error(`[stories] react -> ${res.status}`));
      rollback(body?.error ?? FAILED);
    }
  } catch (error) {
    reportError(error);
    rollback(FAILED);
  }
};

const loadPage = async (): Promise<boolean> => {
  try {
    const res = await fetch(
      `/api/stories?word=${encodeURIComponent(props.word)}&page=${page + 1}`,
      {
        cache: "no-store",
      },
    );
    if (!res.ok) throw new Error(`[stories] page ${page + 1} -> ${res.status}`);
    const data = (await res.json()) as { hasMore: boolean; items: Story[] };
    const known = new Set(items.value.map((s) => s.id));
    // The featured story sits in the head; a story that arrived between two pages must not show twice.
    items.value.push(...data.items.filter((s) => s.id !== featuredId && !known.has(s.id)));
    page += 1;
    hasMore.value = data.hasMore;
    return true;
  } catch (error) {
    reportError(error);
    return false;
  }
};

// "Alle lesen" reveals what is loaded at once, then loads the remaining pages one after another (`hasMore` decides).
// A failed page keeps the button (it retries) and leaves the pages already loaded in place.
const expand = async (): Promise<void> => {
  if (loading.value) return;
  loading.value = true;
  note.value = "";
  expanded.value = true;
  const firstNew = items.value.length > limit.value;
  if (firstNew) void focusFirstNew();
  while (hasMore.value && page < MAX_PAGES) {
    // oxlint-disable-next-line no-await-in-loop -- pages depend on each other (`hasMore`), so they load one after another
    if (!(await loadPage())) {
      note.value = FAILED;
      break;
    }
  }
  loading.value = false;
  if (!firstNew) void focusFirstNew();
};

const focusFirstNew = async (): Promise<void> => {
  await nextTick();
  list.value?.querySelector<HTMLElement>("li[tabindex]")?.focus();
};
</script>

<style lang="scss">
@use "@styles/components/word-stories";
</style>
