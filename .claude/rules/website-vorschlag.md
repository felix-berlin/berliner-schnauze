---
paths:
  - "website/src/components/Vorschlag*.vue"
  - "website/src/components/SourcesField.vue"
  - "website/src/lib/vorschlag/**"
  - "website/src/pages/api/suggest-word.ts"
  - "website/src/pages/api/vorschlag-options.ts"
  - "website/src/pages/wort-vorschlagen.astro"
  - "website/public/vorschlag-sync.js"
  - "website/src/utils/suggestWordSchema.ts"
  - "website/src/utils/submissionSchema.ts"
---

# Suggest-word form (website/)

Paths are relative to `website/`.

- **Suggest-word form**: `VorschlagForm.vue` is one form for the modal (`lib/vorschlag/open.ts`, opened by `lib/vorschlag/triggers.ts` from every `a[href^="/wort-vorschlagen"]` outside the site navigation (header, main menu, footer link to the page), `data-thema` preselects a topic) and the page `/wort-vorschlagen`. It posts to `/api/suggest-word`, which validates (`src/utils/suggestWordSchema.ts`), verifies the Turnstile token server-side (fails closed) and stores it in the Payload `suggestions` collection; its `afterChange` hook mails the editors (`SMTP_URL`, `SUGGEST_MAIL_TO`; without `SMTP_URL` mails go to the console). A failed mail keeps the suggestion. Draft: `sessionStorage` (`vorschlag:draft`, no name/email); name/email only in `localStorage` (`vorschlag:profile`, after an explicit tick). Offline: the suggestion waits in IndexedDB (`lib/vorschlag/queue.ts`); `public/vorschlag-sync.js` (added to the worker by a hook in `astro.config.mjs`, workbox 8 has no `importScripts`) wakes the page, `VorschlagSync.vue` sends it with a fresh Turnstile token. Sources come from `SourcesField.vue` (`plain` variant; `lib/sources.ts`, `sourcesField` in `utils/submissionSchema.ts`); the page shows them with `lib/sourceList.ts` and `word/SourceList.astro`. `word/ContributeForm.vue` (facts) uses the same sources field. Turnstile (~1.4 MB) loads with the first input, a restored sendable draft, opening an earlier draft or the submit, not on focus. The page reserves the form height (`.reserve` in `styles/objects/_vorschlag-page.scss`): adjust it when the empty form grows.
