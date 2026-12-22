<template>
  <section v-if="kinds.length" class="section" aria-labelledby="settings-push">
    <h2 id="settings-push">Benachrichtigungen</h2>
    <div v-if="notice" class="notice" :data-tone="view">
      <component :is="view === 'blocked' ? IconWarning : IconInfo" aria-hidden="true" />
      <div>
        <p class="title">{{ notice.title }}</p>
        <p class="note">{{ notice.text }}</p>
        <p class="note later">Danach kannst du hier einschalten: {{ kindList }}.</p>
      </div>
    </div>
    <div v-else-if="view === 'unsupported'">
      <p class="title">Dieser Browser kann das nicht.</p>
      <p class="note">Nachschlagen klappt trotzdem.</p>
    </div>
    <div v-else>
      <ul class="rows" role="list">
        <li v-for="kind in kinds" :key="kind">
          <div>
            <label class="label" :for="`push-${kind}`">
              <span :id="`push-${kind}-title`" class="title">{{
                NOTIFICATION_KINDS[kind].title
              }}</span>
              <span :id="`push-${kind}-text`" class="note">{{
                NOTIFICATION_KINDS[kind].text
              }}</span>
            </label>
            <label v-if="kind === 'word' && isOn(kind)" class="hour">
              Uhrzeit
              <select :value="hour" @change="onHour">
                <option v-for="h in NOTIFICATION_HOURS" :key="h" :value="h">{{ h }} Uhr</option>
              </select>
            </label>
          </div>
          <input
            :id="`push-${kind}`"
            class="c-input c-input--checkbox c-switch"
            data-size="lg"
            type="checkbox"
            role="switch"
            :aria-labelledby="`push-${kind}-title`"
            :aria-describedby="`push-${kind}-text`"
            :aria-busy="isBusy"
            :checked="isOn(kind)"
            :disabled="isBusy"
            @change="onToggle(kind, $event)"
          />
        </li>
      </ul>
      <p v-if="view === 'ask'" class="note first">
        Beim ersten Mal fragt dich dein Browser, ob er dir etwas schicken darf.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useNotificationSettings } from "@composables/useNotificationSettings";
import {
  ENABLED_KINDS,
  NOTIFICATION_HOURS,
  NOTIFICATION_KINDS,
  type NotificationKind,
} from "@lib/notificationKinds.ts";
import { computed, defineAsyncComponent } from "vue";

const { kinds = ENABLED_KINDS } = defineProps<{ kinds?: readonly NotificationKind[] }>();

const IconInfo = defineAsyncComponent(() => import("virtual:icons/lucide/info"));
const IconWarning = defineAsyncComponent(() => import("virtual:icons/lucide/triangle-alert"));

const { hour, isBusy, isOn, setHour, toggle, view } = useNotificationSettings();

const NOTICES: Record<string, { text: string; title: string }> = {
  blocked: {
    text: "Klick auf das Symbol links neben der Adresse, erlaube Benachrichtigungen und lade die Seite neu.",
    title: "Dein Browser blockiert Benachrichtigungen",
  },
  "needs-app": {
    text: "Auf iPhone und iPad gehen Benachrichtigungen erst, wenn die Schnauze auf dem Home-Bildschirm liegt: in Safari auf „Teilen“, dann „Zum Home-Bildschirm“.",
    title: "Dafür brauchst du die App",
  },
};
const notice = computed(() => NOTICES[view.value]);
const kindList = computed(() =>
  new Intl.ListFormat("de").format(kinds.map((k) => NOTIFICATION_KINDS[k].title)),
);

async function onToggle(kind: NotificationKind, event: Event): Promise<void> {
  const box = event.target as HTMLInputElement;
  await toggle(kind, box.checked);
  // Refused or failed: the state never changed, so Vue does not touch the box.
  box.checked = isOn(kind);
}

const onHour = (event: Event) => setHour(Number((event.target as HTMLSelectElement).value));
</script>
