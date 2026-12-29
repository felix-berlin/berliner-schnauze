---
paths:
  - "website/src/components/search/**"
  - "website/src/lib/search/**"
  - "website/src/services/serverWordDb.ts"
  - "website/src/services/wordSearchDb.ts"
  - "website/src/services/homeStats.ts"
  - "website/src/pages/api/search/**"
  - "website/src/pages/index.astro"
  - "website/src/components/home/**"
  - "website/src/services/payload/home.ts"
---

# Search, MiniSearch, start page (website/)

Paths are relative to `website/`.

- **Start page** (`pages/index.astro`; spec `docs/design/startseite-v20/SPEC.md`, a section without data drops): data from `services/payload/home.ts` and `services/homeStats.ts`; a failing stats load degrades to null. Details: `docs/claude/website-misc.md`.
- **Search** (`/wort`, spec `docs/design/suche-v1/SPEC.md`; `/suche` 301-redirects there with its query, `middleware/index.ts`): the page `components/search/SearchPage.astro` + island `SearchApp.vue` and the header quick search dialog `QuickSearch.vue` (native modal `<dialog>`, `/` and Ctrl/⌘+K; panel `QuickSearchPanel.vue` loads on first open, model `lib/search/quick.ts`) share the core in `src/lib/search/` (`runSearch` in `run.ts`, URL state, filters, sort, highlight). The server renders the first hits with the same core (`services/serverWordDb.ts`), so the page works without JS.
- **MiniSearch** provides full-text search, with the German stemmer of `@orama/stemmers`. Everything goes through `searchWords`/`similarWords` in `services/wordSearchDb.ts` (never call the index directly): hits with every search word first, filled up with partial ones below 6; typo hits weigh little on purpose (`weights`), otherwise they outrank the start of the right word. The slim index is assembled once per words array from the stored derived fields in `src/pages/api/search/index.json.ts` (compressed with Brotli on the first request that accepts it, Traefik passes it through) and loaded in the browser by `services/wordSearchDb.ts`. `buildWordDb` and `prepareRanking` work in short slices (`utils/inSlices.ts`; one piece blocks a phone for ~1.5 s). The search page lists and filters on the words alone (`onEntries`); only a query waits for the index. On the server `getServerWordDb(entries)` builds once per entries array and only for a typed query; `getSearchIndexEntries` returns the same array until a word changes, so never copy it before the lookup. `lib/search/rank.ts` keeps the normalized texts per entry object the same way. A sentence no entry contains is looked up word by word (`lib/search/wordByWord.ts`, SPEC §10.1; `/wort` only, the quick search does not show it). `/wort?…` is rate limited (`utils/rateLimit.ts`).
