// Background Sync for the suggestion queue (handoff/vorschlag-v1/SPEC.md G4). Loaded into the generated Workbox worker
// through `importScripts` (astro.config.mjs). Plain script, no modules.
//
// The queue lives in IndexedDB ("vorschlag-queue", written by lib/vorschlag/queue.ts). This worker cannot send it: a
// captcha token only exists in a page (Cloudflare Turnstile), and the server refuses a suggestion without one. So the
// worker wakes the open pages when the connection is back and the page island (VorschlagSync.vue) sends.
// TODO(vorschlag): with no page open nothing is sent until the next visit; a server-side way to accept a queued
// suggestion without a captcha token needs a decision (spam protection, SPEC L3).
self.addEventListener("sync", (event) => {
  if (event.tag !== "vorschlag-queue") return;
  event.waitUntil(
    self.clients.matchAll({ includeUncontrolled: true, type: "window" }).then((clients) => {
      for (const client of clients) client.postMessage({ tag: "vorschlag-queue" });
    }),
  );
});
