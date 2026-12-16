# Matomo-Tracking-Lücken Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the Matomo gaps on word page, search, home, magazin and 404 so the three SEO questions of the spec can be answered.

**Architecture:** Every event goes through the existing `trackEvent(category, action, name, value?)` / `useSearchTracking()` (`website/src/utils/analytics.ts`, `website/src/composable/useSearchTracking.ts`). Vue islands call it in their handlers; static Astro markup gets delegated listeners registered with `onPage` (`@utils/pageLifecycle.ts`), like `watchContributeTriggers`.

**Tech Stack:** Astro 7, Vue 3, Vitest + @vue/test-utils, Matomo JS (`window._paq`).

**Spec:** `docs/superpowers/specs/2026-12-16-matomo-tracking-luecken-design.md`

## Global Constraints

- Category/action strings exactly as in the spec tables (English, case as written).
- Never put user free text (story, contribution, filter input `starts`/`ends`/`rhyme`, comment) into an event.
- No event without a user action (nothing on mount/load, except the 404 page view event, which describes the request).
- No change to the Matomo init in `website/astro.config.mjs`, no new dependency.
- Code, comments, tests in English (`feedback_code_in_english`).
- Component tests mock analytics like the existing ones: `vi.mock("@utils/analytics", () => ({ trackEvent }))` with `const trackEvent = vi.hoisted(() => vi.fn())`.
- Run single tests as `(cd website && rtk vitest run <path>)`; paths below are relative to `website/`.
- Commits: Conventional Commits, scope `analytics` is fine (`feat(analytics): …`).

## Review Focus

1. **Failed submits must not count.** `Contribute sent`, `Story reply sent`, `Story reported` fire only after a 2xx answer; a 4xx/5xx or network error sends nothing. Tests in Task 1 cover the error path.
2. **Audio stop is not a play.** `toggleVoice` on the currently playing key pauses; no event then (Task 1 test).
3. **Free-text filters leak nothing.** A patch `{ rhyme: "ick" }` yields name `rhyme`, never `rhyme:ick` (Task 3 test).
4. **View transitions don't double listeners.** Word-link and magazin read-to-end listeners/observers are dropped on swap; a second `astro:page-load` must not make one click send two events (Task 2 and Task 5 tests).
5. **Typing is not a filter.** A `q`-only patch in `SearchApp` sends no `Filter changed` (Task 3 test).

---

### Task 1: Word page island events

**Files:**

- Modify: `src/composable/useVoicePlayer.ts` (`toggleVoice`)
- Modify: `src/components/word/WordMeanings.vue`, `StoryReplies.vue`, `StoryMenu.vue`, `StoryForm.vue`, `ContributeForm.vue`
- Modify: `src/stores/contribute.ts` (`openContributeForm`)
- Test: `src/tests/unit/composable/useVoicePlayer.test.ts`, `src/tests/unit/components/word/{WordMeanings,StoryReplies,StoryMenu,StoryForm,ContributeForm}.test.ts`, `src/tests/unit/stores/contribute.test.ts`

**Interfaces:**

- Consumes: `trackEvent` from `@utils/analytics`.
- Produces: nothing for other tasks.

Events (category `Word`):

| Where                            | When                                 | action                 | name                    | value                   |
| -------------------------------- | ------------------------------------ | ---------------------- | ----------------------- | ----------------------- |
| `toggleVoice(key, src, wordId?)` | starts playing (not on pause branch) | `Audio played`         | `String(wordId ?? key)` | –                       |
| `WordMeanings` "more" click      | `open = true`                        | `Meanings expanded`    | `""`                    | `split.hidden.length`   |
| `StoryReplies` "more" click      | `all = true`                         | `Replies expanded`     | `""`                    | `rest` before expanding |
| `StoryMenu.pick("copy")`         |                                      | `Story copied`         | `""`                    | –                       |
| `StoryForm.send`                 | after `res.ok`, mode `reply`         | `Story reply sent`     | `""`                    | –                       |
| `StoryForm.send`                 | after `res.ok`, mode `report`        | `Story reported`       | `""`                    | –                       |
| `openContributeForm(id)`         | every call                           | `Contribute opened`    | `id`                    | –                       |
| `ContributeForm` submit          | where `done.value = true`            | `Contribute sent`      | `props.type`            | –                       |
| `ContributeForm.cancel`          |                                      | `Contribute cancelled` | `props.type`            | –                       |

- [ ] **Step 1: Write the failing tests** — one `it` per row, asserting e.g. `expect(trackEvent).toHaveBeenCalledWith("Word", "Contribute sent", "example")`. Plus negatives: `toggleVoice` twice with the same key → exactly one call; `StoryForm` with a mocked 500 and with a rejected fetch → no `Story reply sent`; `ContributeForm` with a refused (4xx) answer → no `Contribute sent`. `useVoicePlayer.test.ts` and `contribute.test.ts` mock `@utils/analytics` the same way.
- [ ] **Step 2: Run them, expect FAIL** — `(cd website && rtk vitest run src/tests/unit/composable/useVoicePlayer.test.ts src/tests/unit/stores/contribute.test.ts src/tests/unit/components/word)`; the new cases fail with "expected trackEvent to have been called".
- [ ] **Step 3: Add the `trackEvent` calls** per table. In `toggleVoice` call it after `current.value = key`, before `await el.play()` (a blocked autoplay still was a click).
- [ ] **Step 4: Run the same command, expect PASS** (all word tests, not only the new ones).
- [ ] **Step 5: Commit** `feat(analytics): track word page interactions`

### Task 2: Word page internal links

**Files:**

- Create: `src/components/word/linkTracking.ts`
- Modify: `src/components/word/SectionCard.astro` (add `data-section={id}` on the `<section class='o-word-section'>`), `src/components/word/WordHead.astro` (add `data-section='kopf'` on its root), `src/components/word/WordPage.astro` (register next to `watchContributeTriggers`)
- Test: `src/tests/unit/components/word/linkTracking.test.ts`

**Interfaces:**

- Produces: `initWordLinkTracking(root?: Document | HTMLElement): () => void` and `watchWordLinkTracking(doc?: Document): () => void` (the latter = `onPage(() => initWordLinkTracking(doc), { doc })`, same shape as `watchContributeTriggers`).

Behaviour: one click listener on `root`; target `closest('a[href^="/wort/"]')`; if found, `trackEvent("Word", "Internal link", link.closest<HTMLElement>("[data-section]")?.dataset.section ?? "andere")`. Modified clicks (ctrl/cmd/middle) count too: they still are an internal navigation choice.

- [ ] **Step 1: Write the failing tests** — `it("names the section of the clicked word link")` (fixture `<section data-section="verwandt"><a href="/wort/kiez">` → `("Word","Internal link","verwandt")`); `it("falls back to andere")`; `it("ignores links outside /wort/")` (`/magazin/x`, `https://…` → no call); `it("cleanup removes the listener")`; `it("sends once after a second page-load")` (call `watchWordLinkTracking` flow: dispatch `astro:page-load`, `astro:before-swap`, `astro:page-load`, click → one call; see `contributeTriggers.test.ts` for the lifecycle setup).
- [ ] **Step 2: Run, expect FAIL** — `(cd website && rtk vitest run src/tests/unit/components/word/linkTracking.test.ts)`, module not found.
- [ ] **Step 3: Implement `linkTracking.ts`, add the two `data-section` attributes, register in `WordPage.astro`.**
- [ ] **Step 4: Run the test plus `src/tests/unit/components/word/wordPage.test.ts src/tests/unit/components/word/SectionCard.test.ts src/tests/unit/components/word/wordHead.test.ts`, expect PASS** (update snapshots only if the sole diff is the new attribute).
- [ ] **Step 5: Commit** `feat(analytics): track internal links on word pages`

### Task 3: Search page and quick search

**Files:**

- Modify: `src/composable/useSearchTracking.ts` (add `searchPatchEvents`), `src/components/search/SearchApp.vue` (`set` wrapper, `jump`), `src/components/search/HitList.vue`, `src/components/search/HitRow.vue`, `src/components/search/SemanticSearch.vue`, `src/components/search/QuickSearchPanel.vue` (`act`)
- Test: `src/tests/unit/composable/useSearchTracking.test.ts`, `src/tests/unit/components/search/{SearchApp,HitList,HitRow,SemanticSearch,QuickSearchPanel}.test.ts`

**Interfaces:**

- Produces: `searchPatchEvents(patch: Partial<SearchState>): [action: string, name: string][]` (pure, in `useSearchTracking.ts`).
- Produces: `HitRow` props `position?: number` and `ai?: boolean`.

`searchPatchEvents` rules, per key of the patch, in key order:

- `q` → nothing.
- `sort` → `["Sort changed", value ?? "off"]`.
- `starts` / `ends` / `rhyme` → `["Filter changed", value ? key : `${key}:off`]`.
- empty (`undefined`, `""`, `false`, `[]`) → `["Filter changed", `${key}:off`]`.
- array → `["Filter changed", `${key}:${value.join(",")}`]`.
- else → `["Filter changed", `${key}:${String(value)}`]`.

Wiring:

- `SearchApp`: every template `@update="set"` becomes `@update="update"`, with `update(patch)` = send each `searchPatchEvents(patch)` as `trackEvent("Search", action, name)`, then `set(patch)`. `SearchField` (q) keeps calling `set` or goes through `update`, both fine since `q` yields nothing. `resetFilters` → `trackEvent("Search", "Filter changed", "reset")`. `jump(letter)` → `trackEvent("Search", "Alphabet jump", letter)`.
- `HitList`: a `positions` computed (`Map<slug, number>`, 1-based rank over `row.kind === "hit"` rows only, letter/divider rows skipped) passed as `:position`.
- `HitRow`: click on its link → `trackEvent("Search", props.ai ? "AI result clicked" : "Result clicked", entry.slug, props.position)`; the play button (`@click.prevent.stop`) sends no click event.
- `SemanticSearch`: pass `:position="i + 1"` and `ai` to its `HitRow`s; `start()`/`run()` from the "angebot" action → `AI search started`; `dismiss` → `AI search dismissed` (both name `""`).
- `QuickSearchPanel.act`: `case "open-word"` → `trackEvent("Search", "Result clicked", intent.slug, position)`, position = 1-based index of the slug among `view.options` of kind `word`. Put the call before `navigate`.

- [ ] **Step 1: Write the failing tests** — `searchPatchEvents`: table test with `{q:"x"}`→`[]`, `{rhyme:"ick"}`→`[["Filter changed","rhyme"]]`, `{rhyme:undefined}`→`rhyme:off`, `{pos:["verb","nomen"]}`→`pos:verb,nomen`, `{pos:[]}`→`pos:off`, `{berolinismus:true}`→`berolinismus:true`, `{sort:"az"}`→`[["Sort changed","az"]]`. Components: `SearchApp` emits `update` from `SortSelect`/`FilterGroups` → matching `trackEvent`; `q`-only update → no call; `HitList` gives the second hit after a letter row `position 2`; `HitRow` link click → `("Search","Result clicked","kiez",3)`, play click → none; `SemanticSearch` hit click → `"AI result clicked"`; `QuickSearchPanel` picking the second word option → position 2.
- [ ] **Step 2: Run, expect FAIL** — `(cd website && rtk vitest run src/tests/unit/composable/useSearchTracking.test.ts src/tests/unit/components/search)`.
- [ ] **Step 3: Implement as above.**
- [ ] **Step 4: Run the same command, expect PASS.**
- [ ] **Step 5: Commit** `feat(analytics): track search result clicks, filters and sort`

### Task 4: Home

**Files:**

- Modify: `src/components/home/HomeSearch.vue`, `src/components/home/FreshLists.vue`, `src/components/home/BonTeaser.vue`
- Test: `src/tests/unit/components/home/{HomeSearch,FreshLists,BonTeaser}.test.ts`

**Interfaces:**

- Consumes: `useSearchTracking()` (unchanged signature `(q: string, total: number) => void`), but HomeSearch needs category `Home Search`: give `useSearchTracking` an optional parameter `category = "Word Search"` and pass it through to `setMatomoSearch`.

Wiring:

- `HomeSearch`: after `result.value = { count: found.count, q, … }` call the tracker with `(q, found.count)`. A hit link click (and the keyboard path that opens a hit) → `trackEvent("Search", "Result clicked", hit.slug, hit.index + 1)`.
- `FreshLists`: `watch(active, (key) => trackEvent("Home", "Fresh list tab", key))` — covers click and arrow keys, not the initial value.
- `BonTeaser`: `give(yes)` (only when it proceeds, i.e. after the `answer !== null` guard) → `trackEvent("Home", "Bon teaser answered", yes ? "yes" : "no")`; `reset` → `trackEvent("Home", "Bon teaser reset", "")`.

- [ ] **Step 1: Write the failing tests** — HomeSearch: typing a query with results → `setMatomoSearch`-mock (or `_paq`) gets `("kiez","Home Search",n)`; hit click → `Result clicked` with `index + 1`. `useSearchTracking.test.ts`: custom category is passed through, default stays `"Word Search"`. FreshLists: switching tab sends the key, mount sends nothing. BonTeaser: second `give` while answered sends nothing.
- [ ] **Step 2: Run, expect FAIL** — `(cd website && rtk vitest run src/tests/unit/components/home src/tests/unit/composable/useSearchTracking.test.ts)`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the same command, expect PASS.**
- [ ] **Step 5: Commit** `feat(analytics): track home search and home modules`

### Task 5: Magazin

**Files:**

- Modify: `src/utils/magazinArticle.ts`
- Test: `src/tests/unit/utils/magazinArticle.test.ts`

Wiring:

- The button click handler (`canFold` branch) → `trackEvent("Magazin", "Section expanded", section.querySelector("h2")?.textContent?.trim() ?? "")` before `expand`. The `beforematch` / footnote paths and the no-fold path send nothing.
- Read to end: in `initMagazinArticle`, an `IntersectionObserver` on the last child of `.js-magazin-body`; first intersection → `trackEvent("Magazin", "Read to end", location.pathname)`, then `disconnect()`. Keep the observer in a module variable and disconnect it at the start of the next `initMagazinArticle` (same as `stopSpies`).

- [ ] **Step 1: Write the failing tests** — click on `.js-magazin-more` → event with the h2 text; `beforematch` → none; mocked `IntersectionObserver` firing twice → one `Read to end`; calling `initMagazinArticle` twice disconnects the first observer.
- [ ] **Step 2: Run, expect FAIL** — `(cd website && rtk vitest run src/tests/unit/utils/magazinArticle.test.ts)`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** `feat(analytics): track magazin list expansion and read to end`

### Task 6: 404 and the tracking overview

**Files:**

- Create: `src/utils/notFoundEvent.ts`, `src/tests/unit/utils/notFoundEvent.test.ts`
- Modify: `src/pages/404.astro` (a `<script>` that calls it on `astro:page-load`)
- Create: `docs/claude/website-tracking.md` (repo root `docs/`)

**Interfaces:**

- Produces: `notFoundEventName(path: string, referrer: string, host: string): string` and `trackNotFound(): void` (= `trackEvent("Error", "404", notFoundEventName(location.pathname, document.referrer, location.host))`).

`notFoundEventName` rules: referrer empty → `"<path> <- direkt"`; referrer on `host` → `"<path> <- <referrer pathname>"` (no query, no hash); anything else → `"<path> <- extern"`.

- [ ] **Step 1: Write the failing tests** — `("/wort/x", "", h)` → `"/wort/x <- direkt"`; `("/x", "https://berliner-schnauze.wtf/magazin/y?a=1#b", "berliner-schnauze.wtf")` → `"/x <- /magazin/y"`; `("/x", "https://google.com/search?q=…", h)` → `"/x <- extern"`; unparsable referrer → `extern`.
- [ ] **Step 2: Run, expect FAIL** — `(cd website && rtk vitest run src/tests/unit/utils/notFoundEvent.test.ts)`.
- [ ] **Step 3: Implement, wire into `404.astro`.**
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Write `docs/claude/website-tracking.md`** — one table of all events (existing ones from `grep -rn "trackEvent(" website/src --include=*.ts --include=*.vue --include=*.astro`, excluding tests, plus the new ones): category, action, name, value, file. Below it the five Matomo goals from the spec and one line: "Rename an event only together with this table and the Matomo goal that matches it." Add a pointer line to it in `website/CLAUDE.md` where analytics/tracking is mentioned (or at the end of the architecture part).
- [ ] **Step 6: Commit** `feat(analytics): track 404s and document all events`

### Task 7: Full verification

- [ ] **Step 1:** `pnpm test:unit` — all green, coverage of changed files not lower than before (memory `feedback_close_coverage_after_features`).
- [ ] **Step 2:** `pnpm lint` then `git diff` (lint auto-fixes; commit fixes as `style(analytics): lint`).
- [ ] **Step 3:** `pnpm typechecking`.
- [ ] **Step 4:** Manual check in the dev server (`pnpm dev`; Matomo itself is off locally, but `trackEvent` still fills `window._paq`): open a word page, play audio, click a related word; search with a filter and click a hit; open `/gibtsnicht`. After each step `window._paq` in the devtools console holds exactly one new `trackEvent` entry; a plain page load adds none (except the 404 event). Never run this against a build with the production `MATOMO_SITE_ID`.
