import type { NotificationKind } from "@lib/notificationKinds.ts";

import { persistentAtom } from "@nanostores/persistent";
import { useStore } from "@nanostores/vue";
import { isPwaInstalled } from "@stores/installApp.ts";
import {
  $notificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
} from "@stores/notificationPermission.ts";
import {
  $pushState,
  isPushSupported,
  loadPushState,
  subscribePush,
  unsubscribePush,
} from "@stores/pushSubscription.ts";
import { jsonCodec } from "@utils/jsonCodec";
import { computed, onMounted, ref } from "vue";

/** The visitor's choice on this device; the job that sends the messages will need it on the server. */
export const $notificationKinds = persistentAtom<NotificationKind[]>("push:kinds", [], jsonCodec);
export const $notificationHour = persistentAtom<number>("push:hour", 8, jsonCodec);

/** iPadOS Safari reports a Mac, but no Mac has a touch screen. */
const isIos = (): boolean =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

export function useNotificationSettings() {
  const permission = useStore($notificationPermission);
  const pushState = useStore($pushState);
  const kinds = useStore($notificationKinds);
  const hour = useStore($notificationHour);
  const isWorking = ref(false);

  // iOS first: Safari there has no Notification at all until the site runs as an app.
  const needsApp = isIos() && !isPwaInstalled();
  const isSupported = isNotificationSupported() && isPushSupported();
  const view = computed(() => {
    if (needsApp) return "needs-app";
    if (!isSupported) return "unsupported";
    if (permission.value === "denied") return "blocked";
    return permission.value === "granted" ? "granted" : "ask";
  });
  const isBusy = computed(() => isWorking.value || pushState.value === "loading");
  const isOn = (kind: NotificationKind) =>
    pushState.value === "subscribed" && kinds.value.includes(kind);

  onMounted(() => {
    if (isSupported) void loadPushState();
  });

  /** Permission and subscription in one step; false when either did not come about. */
  async function enable(): Promise<boolean> {
    if ($notificationPermission.get() !== "granted") {
      await requestNotificationPermission();
      const answer = $notificationPermission.get() as string;
      // Just refused: a second call only shows the existing "blocked" toast.
      if (answer === "denied") await requestNotificationPermission();
      if (answer !== "granted") return false;
    }
    await subscribePush();
    return $pushState.get() === "subscribed";
  }

  async function toggle(kind: NotificationKind, on: boolean): Promise<void> {
    isWorking.value = true;
    try {
      const rest = $notificationKinds.get().filter((k) => k !== kind);
      if (on) {
        if (await enable()) $notificationKinds.set([...rest, kind]);
        return;
      }
      $notificationKinds.set(rest);
      if (!rest.length) await unsubscribePush();
    } finally {
      isWorking.value = false;
    }
  }

  return { hour, isBusy, isOn, setHour: (h: number) => $notificationHour.set(h), toggle, view };
}
