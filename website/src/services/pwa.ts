// Registers the beforeinstallprompt listener before any island hydrates.
import "@stores/installApp";
import { createToastNotify, dismissToast } from "@stores/toastNotify";
import { trackEvent } from "@utils/analytics";
import { registerSW } from "virtual:pwa-register";

import { version } from "../../package.json";

const PWA_UPDATED_KEY = "pwa-just-updated";
const UPDATE_CHECK_MS = 60 * 60 * 1000;
// If the waiting worker never takes control (it went redundant), navigate anyway.
const SWITCH_TIMEOUT_MS = 3000;

// Blocked storage (privacy settings) throws: without the guard the worker below would never register.
const takeUpdatedVersion = (): string | null => {
  try {
    const value = sessionStorage.getItem(PWA_UPDATED_KEY);
    if (value) sessionStorage.removeItem(PWA_UPDATED_KEY);
    return value;
  } catch {
    return null;
  }
};

const updatedVersion = takeUpdatedVersion();
if (updatedVersion) {
  const shown = createToastNotify({
    status: "success",
    text: `Du nutzt jetzt Version ${updatedVersion}.`,
    title: "Update is drin",
  });
  if (shown) trackEvent("App", "Update success shown", "PWA");
}

// A new worker is installed and waiting: switch to it on the next navigation.
let updateReady = false;
// The page runs old code, but its assets may be gone: every navigation must be a full page load.
let stale = false;
// Another tab (or a bfcache restore) already switched workers: nothing is waiting any more.
let switched = false;
// Set when this tab asked the waiting worker to take over: what to do once it controls the page.
let afterSwitch: (() => void) | undefined;

const markSwitched = () => {
  switched = true;
  // Its "Neu laden" would only duplicate the stale toast's "Neu laden".
  dismissToast("update");
};

const showStale = (title: string, text: string, label: string) => {
  if (stale) return;
  stale = true;
  const shown = createToastNotify({
    actions: [{ label: "Neu laden", onClick: () => window.location.reload() }],
    id: "stale",
    status: "warning",
    text,
    title,
  });
  if (shown) trackEvent("App", label, "PWA");
};

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    updateReady = true;
    const shown = createToastNotify({
      actions: [
        {
          label: "Neu laden",
          onClick: () => {
            trackEvent("App", "Update accepted by user", "PWA");
            switchNow(() => window.location.reload());
          },
        },
        // Closes the toast only: the update still applies on the next navigation.
        { label: "Später", onClick: () => {}, secondary: true },
      ],
      icon: "update",
      id: "update",
      status: "info",
      text: "Einmal neu laden, dann hast du den neuesten Stand.",
      title: "Neue Version is da",
    });
    if (shown) trackEvent("App", "Update toast shown", "PWA");
  },
  // The new worker controls this page now, after switchNow() here or in another tab.
  onNeedReload() {
    // Cached pages reference the old build's chunks, which the new precache no longer holds.
    void caches.delete("pages");
    if (afterSwitch) {
      afterSwitch();
      return;
    }
    markSwitched();
    showStale(
      "Seite is nich mehr aktuell",
      "Berliner Schnauze wurde in einem anderen Tab aktualisiert. Lade diese Seite neu, damit alles läuft.",
      "Stale tab notified",
    );
  },
  onOfflineReady() {
    if (import.meta.env.DEV) {
      console.log("PWA application ready to work offline");
    }

    createToastNotify({
      status: "success",
      text: "Wörter, die du schon einmal geöffnet hast, kannst du jetzt auch ohne Netz nachschlagen.",
      title: "Jetzt ooch offline",
    });

    trackEvent("App", "Is Offline ready", "PWA");
  },
  onRegisterError(err) {
    console.error("[pwa] Service Worker registration failed:", err);
    // The dev server has no service worker (unless PWA_DEBUG): the hint would only be noise there.
    if (import.meta.env.DEV) return;
    createToastNotify({
      id: "sw-unavailable",
      oncePerSession: true,
      status: "info",
      text: "Offline-Modus und Benachrichtigungen gehen in diesem Browser nicht. Nachschlagen klappt trotzdem.",
      title: "Nich alles verfügbar",
    });
  },
  onRegisteredSW(swScriptUrl, registration) {
    if (import.meta.env.DEV) {
      console.log("SW registered: ", swScriptUrl);
    }

    trackEvent("App", "Service Worker registered", "PWA");

    if (!registration) return;
    // ClientRouter navigations are fetches, so the browser never checks for a new worker on its own.
    const checkForUpdate = () => {
      if (registration.installing || !navigator.onLine) return;
      registration.update().catch(() => {});
    };
    setInterval(checkForUpdate, UPDATE_CHECK_MS);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkForUpdate();
    });
  },
});

function switchNow(then: () => void) {
  try {
    sessionStorage.setItem(PWA_UPDATED_KEY, version);
  } catch {
    // No success toast after the reload, the update still goes through.
  }
  // Another tab already switched: no worker is waiting any more, this page only needs the reload.
  if (switched) return then();
  afterSwitch = then;
  void updateSW();
  setTimeout(then, SWITCH_TIMEOUT_MS);
}

/** /settings/cache „Alles neu laden“: the waiting worker takes over now and the page reloads onto it. */
export const applyWaitingUpdate = (): void => switchNow(() => window.location.reload());

document.addEventListener("astro:before-preparation", (event) => {
  // A form submit keeps its view transition: a full load would turn the POST into a GET.
  if (event.formData || !(updateReady || stale)) return;
  const href = event.to.href;
  // Same URL on back/forward (the history entry is already current): assign() then reloads in place.
  const go = () => window.location.assign(href);
  if (switched || !updateReady) {
    event.loader = async () => go();
    return;
  }
  trackEvent("App", "Update applied on navigation", "PWA");
  // Never resolves: the page is left by go(), the view transition must not swap in the meantime.
  event.loader = () => new Promise<void>(() => switchNow(go));
});

// A lazy chunk or island of this build failed to load: most likely a deploy removed it.
const onLoadError = () =>
  showStale(
    "Da fehlt wat",
    "Ein Teil der Seite konnte nicht geladen werden. Lade die Seite neu, dann klappt es wieder.",
    "Asset load error",
  );
window.addEventListener("vite:preloadError", onLoadError);
document.addEventListener("astro:hydration-error", onLoadError);

// Restored from the back/forward cache after another tab switched workers: it missed the event.
const initialController = navigator.serviceWorker?.controller;
window.addEventListener("pageshow", (event) => {
  if (event.persisted && navigator.serviceWorker?.controller !== initialController) {
    markSwitched();
    showStale(
      "Seite is nich mehr aktuell",
      "Berliner Schnauze wurde zwischendurch aktualisiert. Lade diese Seite neu, damit alles läuft.",
      "Stale bfcache page notified",
    );
  }
});

// Connection: "Wieder online" replaces "Keene Verbindung" in place (same id, SPEC E).
const showOffline = () =>
  createToastNotify({
    icon: "offline",
    id: "connection",
    status: "warning",
    text: "Du bist offline. Wörter, die du schon einmal geöffnet hast, kannst du weiter nachschlagen.",
    title: "Keene Verbindung",
  });
window.addEventListener("offline", showOffline);
window.addEventListener("online", () =>
  createToastNotify({
    icon: "online",
    id: "connection",
    status: "success",
    title: "Wieder online",
  }),
);
if (!navigator.onLine) showOffline();
