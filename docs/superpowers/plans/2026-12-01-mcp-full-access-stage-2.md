# MCP full access, Stage 2 (drafts everywhere) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Claude can write drafts of Themen, word types, posts and the editable globals over MCP, and publish them with the approved tools, without any public page changing before a publish.

**Architecture:** `versions: { drafts: true }` on `themen`, `word-types` and the six globals, with migrations that mark every existing row published so nothing disappears. The existing draft guards (`hooks/mcpDraftOnly.ts`) and the cache-stamp draft skip are extended to these collections and to globals (globals get their own `beforeOperation` guard, the plugin's global update tool defaults to `draft: false`). Publishing reuses `lib/mcpPublish.ts`; globals get one new tool `publishGlobal`.

**Tech Stack:** Payload 3 (Postgres), `@payloadcms/plugin-mcp` 3.94.2, zod 3, Vitest against `DATABASE_URL_TEST`.

**Spec:** `docs/superpowers/specs/2026-12-01-mcp-full-access-design.md` (section "Stage 2: drafts everywhere"). Builds on Stage 1 (branch `felix-berlin/mcp-improvments`, PR #1987); this branch `felix-berlin/mcp-drafts-everywhere` is stacked on it.

## Global Constraints

- Everything from the Stage 1 plan's Global Constraints still holds (English code, commit format, no permanent delete, capabilities default off, migrations `DEFAULT false`, tests only via `scripts/with-env.sh pnpm cms:test`).
- **No public page empties or changes on deploy:** every migration that adds drafts sets `_status = 'published'` on all existing main rows (collections and globals) in `up`; `down` drops what `up` added.
- **Expand only:** the old `web` (Stage 1 code) must keep working against the migrated schema during a rolling release.
- Drafts for: `themen`, `word-types`, `pages` (owner decision 2026-12-01: legal pages too; keep `maxPerDoc: 50`), globals `home`, `word-page`, `anki`, `company`, `navigation`, `affiliate`.
- MCP capabilities added: `themen` create+update, `word-types` update, `pages` update, `posts` create+update, update for the six globals; all draft-only.
- Publish tools: `MCP_DOC_COLLECTIONS` becomes `["words", "posts", "themen", "word-types", "pages"]`; new tool `publishGlobal({ global })` for the six globals, with an `ask` rule. No unpublish/trash for globals (a global has no "off" state the site can render).
- Draft preview for Themen/start page: not built; the owner reviews drafts in the admin (spec left it to the builder).
- The pending contract that drops `home.facts` (payload/CLAUDE.md) must now also drop the matching version table; note it there.

## Review Focus

1. **Existing data after migration:** a thema, a word type and the `home` global that existed before the migration are still returned by the site's reads (`siteRead()` for themen, a word populated with its `wordTypes`, `findGlobal` without `draft`) with unchanged content.
2. **Draft save of a global:** `updateHome` over MCP with `draft: true` leaves `findGlobal({ slug: "home" })` (the site's call) unchanged and does not stamp the cache; `publishGlobal` then changes both.
3. **Global update without `draft`:** `updateHome` over MCP with `draft: false` (or omitted) is refused with 403 and changes nothing.
4. **Populated draft relation:** a word linked to a draft-only (never published) thema does not show that thema in `siteRead()` reads.
5. **Old web against new schema:** the Stage 1 site code (contentAccess on themen, no `_status` filter) still reads all themen after the migration (covered by `scripts/migration-upgrade-test.sh`).

---

### Task 1: Drafts for Themen, word types and pages

**Files:**

- Modify: `payload/src/collections/Themen.ts`, `payload/src/collections/WordTypes.ts`, `payload/src/collections/Pages.ts` (`versions: { drafts: true }`, pages keep `maxPerDoc: 50`, `access: draftsAccess`, hooks `beforeOperation: [mcpUpdateDraftOnly]`, `beforeChange: [mcpDraftOnly]`)
- Create: `payload/src/migrations/<ts>_content_drafts.ts` (generated, then edited: backfill)
- Test: `payload/tests/drafts.test.ts` (new)

**Interfaces:**

- Consumes: `draftsAccess` (`src/access.ts`), `mcpDraftOnly`, `mcpUpdateDraftOnly` (`hooks/mcpDraftOnly.ts`).
- Produces: `themen` and `word-types` with `_status`; later tasks rely on both being drafts-enabled.

- [ ] **Step 1: Failing tests** in `tests/drafts.test.ts` (helper `site = { overrideAccess: false, context: { siteRead: "published" } }` as the site's `siteRead()` passes it):
  - `it("hides a draft change of a published thema from the site")`: create thema published, `update(..., data: { name: "Neu" }, draft: true)`; `find({ collection: "themen", ...site })` still shows the old name.
  - `it("hides a never-published thema from words populated for the site")` (Review Focus 4): draft thema linked to a published word; `find({ collection: "words", depth: 1, ...site })` has no such thema in `themen`.
  - `it("hides a draft change of a word type from the site")`: same as the first for `word-types`, read through a populated word.
  - `it("hides a draft change of a legal page from the site")`: same as the first for `pages` (`title`).
- [ ] **Step 2: Run** `scripts/with-env.sh pnpm cms:test -- tests/drafts.test.ts` — expected: FAIL (no `draft` versions; the update overwrites the name).
- [ ] **Step 3: Implement** the collection changes listed under Files.
- [ ] **Step 4: Migration** `scripts/with-env.sh pnpm cms:migrate:create content_drafts`; then add to `up`, after the generated SQL: `UPDATE "themen" SET "_status" = 'published'; UPDATE "word_types" SET "_status" = 'published'; UPDATE "pages" SET "_status" = 'published';` and the same on the existing `_pages_v` rows (`version__status`) so the pages history counts as published (check the generated table/column names). Read the generated SQL: only additions (columns, enum, `_themen_v`/`_word_types_v` tables).
- [ ] **Step 5: Run** the test file and the full suite — PASS.
- [ ] **Step 6: Commit** `feat(cms): drafts for themen, word types and legal pages`.

### Task 2: MCP writes Themen, word types, pages and posts as drafts

**Files:**

- Modify: `payload/src/mcp.ts` (`themen: find+create+update`, `word-types: find+update`, `pages: find+update`, `posts: find+create+update`; descriptions say "nur als Entwurf, `draft: true`"), `payload/src/collections/Posts.ts` (add `beforeOperation: [mcpUpdateDraftOnly]`, `beforeChange: [mcpDraftOnly, …existing]`)
- Create: migration `<ts>_mcp_draft_writes.ts` (generated, `DEFAULT false`)
- Test: `payload/tests/mcp.test.ts`

**Interfaces:**

- Produces: MCP tools `createThemen`, `updateThemen`, `updateWordTypes`, `updatePages`, `createPosts`, `updatePosts` (assert exact names in `tools/list`).

- [ ] **Step 1: Failing tests** (test key gets the new flags):
  - Tool list test extended with the six names.
  - `it("writes themen, word types and posts only as drafts")`: for each collection, an MCP update of a published doc with `draft: true` succeeds and the published main row (`findByID`, `draft: false`) is unchanged; with `draft: false` and with `_status: "published"` it is refused (`403`/text contains "Entwurf") and nothing changed.
  - `it("creates themen and posts as drafts")`: `createThemen`/`createPosts` → stored `_status: "draft"`.
  - Existing-key test: the new flags are `false`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Migration** (`DEFAULT false` only). **Step 5: Run** full suite — PASS.
- [ ] **Step 6: Commit** `feat(mcp): write themen, word types, pages and posts as drafts`.

### Task 3: Drafts for the editable globals

**Files:**

- Modify: `payload/src/globals/{Home,WordPage,Anki,Company,Navigation,Affiliate}.ts` (`versions: { drafts: true }`, hooks below), `payload/src/hooks/mcpDraftOnly.ts`, `payload/src/hooks/cacheStamp.ts` (`withCacheStampGlobal`), `payload/src/mcp.ts` (globals `update: true`, description "nur als Entwurf")
- Create: migration `<ts>_globals_drafts.ts` (generated + backfill), migration for the MCP flags (may be the same file if generated together)
- Modify: `payload/CLAUDE.md` (Pending contract: also drop the `home` version table for `facts`)
- Test: `payload/tests/drafts.test.ts`, `payload/tests/mcp.test.ts`, `payload/tests/cacheStamp.test.ts`

**Interfaces:**

- Produces in `hooks/mcpDraftOnly.ts`: `mcpGlobalDraftOnly: GlobalBeforeOperationHook` — refuses an MCP `update` with `args.draft !== true` (same 403 text as `mcpUpdateDraftOnly`), and `mcpGlobalNoPublish: GlobalBeforeChangeHook` — refuses MCP data with `_status: "published"`.
- Produces in `hooks/cacheStamp.ts`: globals skip the stamp for a draft-only save, using a `beforeOperation` hook that records `args.draft` (key `cacheStampDraftSave:global:<slug>`), mirroring Stage 1's collection logic.

- [ ] **Step 1: Failing tests**:
  - `drafts.test.ts`: `it("keeps the site's global unchanged by a draft save")` — `updateGlobal({ slug: "home", data: { intro: … }, draft: true })`, then `findGlobal({ slug: "home", depth: 0 })` (the site's call) returns the old value; after `updateGlobal(..., data: { _status: "published", … })` it returns the new one. Same check for `navigation`.
  - `mcp.test.ts`: `it("updates globals over MCP only as drafts")` (Review Focus 2 and 3) — `updateHome` with `draft: true` → site read unchanged; with `draft: false`, omitted, or `_status: "published"` → refused, unchanged.
  - `cacheStamp.test.ts`: `it("does not stamp a draft save of a global")`, `it("stamps publishing a global")`.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** — globals config, the two guard hooks attached to each of the six globals (`beforeOperation`, `beforeChange`), cache-stamp skip in `withCacheStampGlobal`, MCP global `update: true`.
- [ ] **Step 4: Migration** `globals_drafts`: generated SQL plus, in `up`, `UPDATE "<global table>" SET "_status" = 'published';` for each of the six globals. Read the generated SQL: additions only.
- [ ] **Step 5: Run** full suite — PASS.
- [ ] **Step 6: Commit** `feat(cms): drafts for the editable globals, MCP writes them as drafts`.

### Task 4: Publish tools for Themen, word types and globals

**Files:**

- Modify: `payload/src/lib/mcpPublish.ts` (`MCP_DOC_COLLECTIONS`, new `publishGlobal`), `payload/src/mcp.ts` (tool list), `.claude/settings.json` (`ask` += `mcp__payload__publishGlobal`)
- Create: migration `<ts>_mcp_publish_global.ts` (`DEFAULT false`)
- Test: `payload/tests/mcp.test.ts`

**Interfaces:**

- Consumes: `forEachDoc`, `docTarget`, `DocResult`, `hasSchedule` from Stage 1.
- Produces: `MCP_DOC_COLLECTIONS = ["words", "posts", "themen", "word-types", "pages"] as const`; `MCP_GLOBALS = ["home", "word-page", "anki", "company", "navigation", "affiliate"] as const`; `publishGlobal(req, slug): Promise<{ global: string; ok: true } | { global: string; ok: false; error: string }>`; tool `publishGlobal` with params `{ global: z.enum(MCP_GLOBALS) }`.

- [ ] **Step 1: Failing tests**:
  - `it("publishes the latest draft of a thema and a word type")`: draft change via `updateThemen`/`updateWordTypes`, `publishDocs` with `collection: "themen"` / `"word-types"`, site read shows it.
  - `it("trashes and restores a thema")`.
  - `it("publishes the latest draft of a legal page")`.
  - `it("publishes the latest draft of a global")`: `updateHome` draft, `publishGlobal({ global: "home" })`, site `findGlobal` shows it, `_status` published.
  - `it("publishing a global without a draft changes nothing")`.
  - Tool list and existing-key tests include `publishGlobal` (`false` on an existing key).
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** — `publishGlobal`: fresh local request (as `forEachDoc`), `findGlobal({ slug, draft: true, overrideAccess: false, req })`, then `updateGlobal({ slug, data: { ...latest, _status: "published" }, draft: false, overrideAccess: false, req })`; catch → `ok: false`. Description German, "nur nach ausdrücklicher Freigabe".
- [ ] **Step 4: Migration** (`DEFAULT false`), `ask` rule. **Step 5: Run** full suite — PASS.
- [ ] **Step 6: Commit** `feat(mcp): publish themen, word types and globals on approval`.

### Task 5: Docs and full verification

- [ ] **Step 1: Docs** — `payload/CLAUDE.md` (MCP section: drafts everywhere, `publishGlobal`; Access and drafts: themen/word-types now `draftsAccess`; Editable site texts: globals have drafts, publish in the admin or via `publishGlobal`), `docs/claude/payload-features.md` (MCP + a short "Drafts on globals" note: the site reads the main row, draft saves only write versions), spec Stage 2 status line.
- [ ] **Step 2: Verify** (repo root): full `cms:test`, `pnpm --filter payload-app lint:check`, `tsc --noEmit` in `payload/`, website unit tests that touch globals/themen (`(cd website && rtk vitest run src/tests/unit/services/payloadSite.test.ts)`), `DATABASE_URL=…_e2e scripts/migration-upgrade-test.sh felix-berlin/mcp-improvments` (base = Stage 1, Review Focus 5). Expected: all green.
- [ ] **Step 3: Commit** `docs(mcp): document drafts everywhere`.
- [ ] **Step 4: Owner step (report, do not run):** before deploying, `scripts/migration-dryrun.sh <prod backup>` against a production backup, and tick the new checkboxes on the production key after deploy.
