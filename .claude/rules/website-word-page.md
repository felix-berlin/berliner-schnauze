---
paths:
  - "website/src/components/word/**"
  - "website/src/components/word-feedback/**"
  - "website/src/pages/wort/**"
  - "website/src/services/payload/wordPage.ts"
  - "website/src/pages/api/stories/**"
  - "website/src/pages/api/comments/**"
  - "website/src/pages/api/comment-votes.ts"
  - "website/src/pages/api/comment-reports.ts"
  - "website/src/pages/api/word-feedback.ts"
  - "website/src/pages/api/word-pulse.ts"
  - "website/src/pages/api/trending.ts"
  - "website/src/utils/wordPulse.ts"
  - "website/src/lib/alternatives.ts"
  - "website/src/lib/lemmaSize.ts"
  - "website/src/lib/wordHead.ts"
  - "website/src/lib/lineMap.ts"
  - "website/src/lib/wordBook.ts"
  - "website/src/lib/ownSubmissions.ts"
---

# Word page, Jeschichten, word feedback, word pulse (website/)

Moved verbatim from `website/CLAUDE.md` (Architecture); loads when you touch these files. Paths are relative to `website/`.

- **Jeschichten (word stories)**: `word/WordStories.vue` → `/api/stories` (+ `/mine`), `/api/comment-votes`, `/api/comment-reports` → Payload `comments`/`comment-votes`/`comment-reports` (old names kept). A new one is stored `pending` and published after review. The collections are login-only, so site queries skip `siteRead()` (own `status` filter, `depth: 0`). Own submissions live in localStorage (`lib/ownSubmissions.ts`). Details: `docs/claude/website-misc.md`.
- **Word feedback**: poll island `word/WordPoll.vue` → `/api/word-feedback` → Payload `word-feedback` (one row per visitor and word, every answer optional, no IPs stored). Counts are computed live, never stored on `words`; the profile lives in memory and reaches localStorage only after the visitor ticks the remember box; comparison groups show only with >= `MIN_GROUP` votes. **Read `docs/claude/website-word-feedback.md` before changing any of it** (hashing, retention, map, locality, delete flow).
- **Word pulse**: `reportWord(id, kind)` in `src/utils/wordPulse.ts` posts view/audio/share/click to `/api/word-pulse` (hooks: word page script, `VoiceButtons` via `useVoicePlayer`, `WordActions` (share), the related-words card `#verwandt` (click); never for drafts), deduped per page load in memory only (nothing in browser storage, errors swallowed); the server counts once per IP, word, kind and Berlin day from an in-memory set (gone on restart). No visitor id is sent or stored. Trending lists: `/api/trending`. Keep `payload-app/word-stats` out of client code (server-only drizzle).
- **Word page** (`pages/wort/[...wordSlug].astro` renders `word/WordPage.astro` from the `WordPageModel` of `services/payload/wordPage.ts`; v23 is the current design (the v22 handoff plus the v23 changes) over the v18 implementation base. The copy of the design is binding, the site speaks as one person: "ich/ick/mir/mein", never "wir/uns/unser/wa", guarded by `tests/unit/wordTexts.test.ts`).
  - **Static parts** (Astro, no JS): `WordHead` (+ `WordOTon`; v23: alternative words as a `<dl>` from `lib/alternatives.ts`, meanings as the `WordMeanings.vue` island (Vue islands, listed with the others below), lemma size steps from `lib/lemmaSize.ts` with fluid sizes; Augenbraue and grammar line from `lib/wordHead.ts`), `SectionCard` (a `<section>` with the rail heading, `objects/_word-section.scss`) around `WordExamplesCard` (an example with `contributorName` or a linked suggestion shows „Beitrag von …“ / „Beitrag aus der Community“ like a fact; `toWord` unwraps the suggestion to its id), `WordFactsCard`, `WordNetworkCard` (the Linienplan of related words, v23: `WordLineMap.vue` island, lines from `lib/lineMap.ts`, colours `--color-line-*`; no SVG net; the `#verwandt` click pulse listens on `.c-line-map a`), `WordAnalysisCard` (one "Form und Klang" section, rows from `formKlangRows`), `WordNumbers`, `WordLinks`, `WordReportLine`, `WordMobileBar`; images via `WordImages` + `Lightbox`. A block without data is not rendered.
  - **Islands:** `WordLineMap`, `WordMeanings`, `WordLemma` (head, audio and Morse underline), `WordToc`, `WordActions`, `WordPoll`, `WordStories`, `ContributeForm` (every contribute write goes through `captchaGate`); `MorseUnderline` is inside `WordLemma`, and other triggers use `data-contribute`. Details: `docs/claude/website-misc.md`.
  - **Drafts** (`?preview`): no poll, trend, Jeschichten or pulse and no write requests.
  - **Caching:** the page is cached (`PAGE_CACHE_CONTROL` set by the page itself, in-process cache and 30 s in the browser), so anything per visitor (own vote, own reactions, own pending Jeschichten, remembered profile) stays in islands, never in the server HTML.
  - **E2E:** `word-v18.spec.ts`, `word-v18-sweep.spec.ts`, `word-v22.spec.ts` (sidebar, tablet tabs, mobile row, Morse), `visual-baseline.spec.ts`; run against a fresh build (the specs block service workers). Details: `docs/claude/website-misc.md`.
  - **Footer book and images:** the word's book is the `footer-callout` slot (`FooterCalloutBook`: `book` plus the "Ooch jut" column of up to two more books via `moreBooks`, `pickMoreBooks` in `lib/wordBook.ts`); every word image stays 4:3.
