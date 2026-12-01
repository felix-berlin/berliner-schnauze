# MCP full access, Stage 1 (read everything, control publishing) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Claude can read all content, community inbox, BON games and aggregated stats over the Payload MCP, and can publish/unpublish/trash/restore words and posts, each call approved by the owner.

**Architecture:** Everything stays in `@payloadcms/plugin-mcp` (`payload/src/mcp.ts`): more collections/globals with `find`, field-level `notOverMcp` for personal fields, and five custom tools (`publishDocs`, `unpublishDocs`, `trashDocs`, `restoreDocs`, `getStats`) gated by the plugin's per-key tool checkboxes (forced default off). Approval happens in Claude Code through checked-in `ask` rules.

**Tech Stack:** Payload 3 (Postgres), `@payloadcms/plugin-mcp` 3.94.2, zod 3 (tool params), Vitest against `DATABASE_URL_TEST`.

**Spec:** `docs/superpowers/specs/2026-12-01-mcp-full-access-design.md` (Stage 1 only; Stage 2 gets its own plan).

## Global Constraints

- Code, comments, identifiers, tests, commits in English; only tool/collection descriptions and error messages shown to the model may be German (match `mcp.ts`).
- Commits: Conventional Commits, scope `mcp` where it fits (`feat(mcp): …`), ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- No permanent delete tool anywhere. No `users`, `payload-mcp-api-keys`, `bon-players`, `comment-votes`, `comment-reports`, raw `word-feedback`/`word-stats`, `media`, `cache-stamp` over MCP.
- Hidden over MCP (`notOverMcp` field access, read + update): `comments.authorName`, `comments.authorTag`, `comments.editKeyHash`; `reports.email`; `bon-games.visitor`, `bon-games.token`, `bon-games.player`, `bon-games.playerName`. Existing hidden fields stay hidden.
- Every new key capability defaults to **off** (`false`), in the field config and in the migration's column default. Existing keys must not gain any capability by the migration.
- `publishDocs`/`unpublishDocs`/`trashDocs`/`restoreDocs`: `collection` ∈ `words | posts`, `ids` 1..100 integers; per-doc result; one failed doc does not roll back others.
- `publishDocs` publishes the stored latest draft as is; it takes no document data.
- Draft guards (`hooks/mcpDraftOnly.ts`) keep refusing live writes through the plugin's own create/update tools.
- Every schema change: `scripts/with-env.sh pnpm cms:migrate:create <name>`, commit the migration (expand only).
- Tests run only against the worktree test DB: `scripts/with-env.sh pnpm cms:test -- <file>` (from repo root).
- `zod` is added to `payload/package.json` with the same major as the plugin uses (`^3.25.50`); never a second zod major.

## Review Focus

1. **Credits survive publish**: a word whose latest draft has examples/facts/related rows with `contributorName` keeps every credit after `publishDocs` (the MCP read strips that field; publishing must not save the stripped version).
2. **Existing keys after migration**: a key that existed before the migration has every new collection flag and every custom tool checkbox `false`.
3. **Mixed batch**: `publishDocs` with one valid id, one unknown id and one trashed id publishes the valid one and reports the two others with a reason.
4. **Published word with no newer draft**: `publishDocs` on it succeeds idempotently (no error, still published, no data change), and `unpublishDocs` on a draft-only word reports "nicht veröffentlicht" instead of failing silently.
5. **Draft save does not stamp**: an MCP `updateWords` with `draft: true` on a published word leaves `cache-stamp.changedAt` unchanged, while `publishDocs`/`unpublishDocs`/`trashDocs` change it.

---

### Task 1: Approval gate in Claude Code

**Files:**

- Modify: `.claude/settings.json` (`permissions`)
- Modify: `docs/superpowers/specs/2026-12-01-mcp-full-access-design.md` (record the verification result under "Approval in the client")

**Interfaces:**

- Produces: tool names used by later tasks: `publishDocs`, `unpublishDocs`, `trashDocs`, `restoreDocs` (client names `mcp__payload__publishDocs` etc.).

- [ ] **Step 1: Verify that `ask` permission rules prompt in auto mode**
      Check the current Claude Code docs (claude-code-guide agent or context7) for how `permissions.ask` rules interact with auto mode and with `bypassPermissions`. Expected: a documented statement. If `ask` does **not** reliably prompt in auto mode, stop the plan and report to the owner (spec: no publish tools on trust).
- [ ] **Step 2: Add `"ask"` to `.claude/settings.json` `permissions`**
      `["mcp__payload__publishDocs", "mcp__payload__unpublishDocs", "mcp__payload__trashDocs", "mcp__payload__restoreDocs"]`. Do not touch `allow`.
- [ ] **Step 3: Record the result** (one paragraph, with the doc link) in the spec section "Approval in the client".
- [ ] **Step 4: Commit**

```bash
git add .claude/settings.json docs/superpowers/specs/2026-12-01-mcp-full-access-design.md
git commit -m "chore(mcp): ask before publish tools run"
```

### Task 2: Read access to content, inbox and BON games

**Files:**

- Modify: `payload/src/mcp.ts` (collections + globals config, descriptions)
- Modify: `payload/src/collections/Comments.ts`, `payload/src/collections/Reports.ts` (all fields but `status` get `update: notOverMcp`; `email` gets read+update), `payload/src/collections/BonGames.ts`
- Create: `payload/src/migrations/<timestamp>_mcp_read_access.ts` (generated)
- Test: `payload/tests/mcp.test.ts`

**Interfaces:**

- Consumes: `notOverMcp` from `payload/src/access.ts`.
- Produces: MCP tools `findPosts`, `findThemen`, `findWordTypes`, `findPages`, `findRedirects`, `findComments`, `findReports`, `updateReports`, `findBonGames`, and `find<Global>` for `home`, `wordPage`, `anki`, `company`, `navigation`, `affiliate` (exact names as the plugin generates them; assert them in the test).

- [ ] **Step 1: Extend the test key and write failing tests in `tests/mcp.test.ts`**
  - Test key in `beforeAll` gets `find: true` for every new collection and global, `reports.update: true`.
  - `it("offers read tools for content, inbox, BON games and globals")`: `tools/list` names equal the full sorted list (existing five plus the new ones).
  - `it("never shows comment author data, with or without select")`: create a published comment with `authorName`, `authorTag`, `editKeyHash`; `findComments` result text contains none of the three values, both without `select` and with `select: { authorName: true, authorTag: true, editKeyHash: true, text: true }`.
  - `it("never shows the reporter mail")`: same pattern for `reports.email`.
  - `it("never shows who played a BON game")`: same pattern for `visitor`, `token`, `player`, `playerName`; `cards` and `score` are present.
  - `it("can only change the status of a report")`: `updateReports` with `{ id, status: "<another valid status>", text: "changed" }` → stored `status` changed, stored `text` unchanged.
  - `it("gives an existing key none of the new capabilities")`: a key created with only `words`/`suggestions` flags has `posts.find`, `comments.find`, `bonGames.find`, `home.find`, `reports.update` all `false` (read the key via Local API).
- [ ] **Step 2: Run** `scripts/with-env.sh pnpm cms:test -- tests/mcp.test.ts` — expected: the new tests FAIL.
- [ ] **Step 3: Implement** — add the collections/globals to `mcp.ts` with short German descriptions that tell the client to set `select` (pattern of the existing ones; `bon-games`: "für Auswertungen besser getStats"); add `notOverMcp` field access as listed in Global Constraints.
- [ ] **Step 4: Migration** — `scripts/with-env.sh pnpm cms:migrate:create mcp_read_access`; check the generated SQL adds only columns with `DEFAULT false` (fix by hand if not).
- [ ] **Step 5: Run** the test file — expected: PASS. Also run `tests/statsQueries.test.ts` (unchanged, guards renames).
- [ ] **Step 6: Commit** `feat(mcp): read content, inbox and BON games over MCP`.

### Task 3: Draft saves don't stamp the cache

**Files:**

- Modify: `payload/src/hooks/cacheStamp.ts` (`stampOnChange`)
- Test: `payload/tests/cacheStamp.test.ts`

**Interfaces:**

- Produces: unchanged exports; `stampOnChange` skips a save that writes only a draft version (main row unchanged), and still stamps publish, unpublish, trash, restore, and any save of a collection without drafts.

- [ ] **Step 1: Failing tests** in `tests/cacheStamp.test.ts`:
  - `it("does not stamp a draft save of a published word")`: published word, read `cache-stamp.changedAt`, `payload.update({ collection: "words", id, data: { berlinerisch: "x" }, draft: true })`, stamp unchanged.
  - `it("does not stamp creating a draft word")`.
  - `it("stamps publishing, unpublishing and trashing a word")`: each changes the stamp (reset `changedAt` between steps).
- [ ] **Step 2: Run** `scripts/with-env.sh pnpm cms:test -- tests/cacheStamp.test.ts` — expected: the two "does not stamp" tests FAIL.
- [ ] **Step 3: Implement** — detect a draft-only save in the afterChange hook. Find out from Payload 3 sources/docs (context7, `query-code` on `/payloadcms/payload`) how an afterChange hook knows the save was `draft: true` (e.g. `req.query.draft` / operation args); one-line `why` comment. If no reliable signal exists, skip only when both `doc._status` and `previousDoc._status` are not `"published"` and report the leftover case (draft save of a published doc still stamps) to the owner.
- [ ] **Step 4: Run** the test file and `tests/mcp.test.ts` — PASS.
- [ ] **Step 5: Commit** `perf(mcp): skip the cache stamp for draft-only saves`.

### Task 4: `publishDocs` and `unpublishDocs`

**Files:**

- Create: `payload/src/lib/mcpPublish.ts`
- Modify: `payload/src/mcp.ts` (`mcp.tools`, `overrideApiKeyCollection`), `payload/src/lib/mcpGuards.ts` (`mcpAuditLine`), `payload/package.json` (`zod`)
- Create: `payload/src/migrations/<timestamp>_mcp_publish_tools.ts` (generated)
- Test: `payload/tests/mcp.test.ts`, `payload/tests/mcpGuards.test.ts` (if it exists; else in `mcp.test.ts`)

**Interfaces:**

- Produces (in `lib/mcpPublish.ts`):
  - `type DocResult = { id: number; ok: true; url: string | null } | { id: number; ok: false; error: string }`
  - `MCP_DOC_COLLECTIONS = ["words", "posts"] as const`
  - `docTarget = { collection: z.enum(MCP_DOC_COLLECTIONS), ids: z.array(z.number().int().positive()).min(1).max(100) }` (zod raw shape, reused by Task 5)
  - `publishDocs(req: PayloadRequest, collection, ids): Promise<DocResult[]>`, `unpublishDocs(...)` same signature
  - `forEachDoc(req, collection, ids, fn: (local: PayloadRequest, id: number) => Promise<DocResult>): Promise<DocResult[]>` — shared loop; runs `fn` per id with its own **local** request (`createLocalReq({ user: req.user }, req.payload)`) so the plugin's MCP-only guards, `notOverMcp` and `mcpKeepCredits` do not apply and each doc commits in its own transaction; catches per id and maps the error message.
  - `mcpDocTools`: the tool definitions array for `mcp.tools` (Task 5 appends to it).
- Tool response: one text item, `JSON.stringify({ results: DocResult[] })`.

- [ ] **Step 1: Failing tests** in `tests/mcp.test.ts` (test key gets `"payload-mcp-tool": { publishDocs: true, unpublishDocs: true }`):
  - `it("publishes the latest draft of each word as is")`: published word, MCP `updateWords` draft change, `publishDocs` → public read shows the change, `_status: "published"`, result `ok: true`.
  - `it("keeps every credit when publishing")` (Review Focus 1): word with a credited `examples` row (set via Local API), MCP draft edit of another field, `publishDocs`, `contributorName` still there.
  - `it("publishes the valid docs of a mixed batch and reports the rest")` (Review Focus 3).
  - `it("publishing an already published word changes nothing")` and `it("unpublishing a draft-only word reports it")` (Review Focus 4).
  - `it("unpublishes a word")`: published → `_status: "draft"`, not in a public `find` (`draft: false`, `_status: published`).
  - `it("hides the publish tools from a key without the checkbox")`: second key with only `words.find`: `tools/list` has no `publishDocs`; a `tools/call` of it errors.
  - `it("gives an existing key no publish tool")` (Review Focus 2): the key from Task 2's existing-key test has `payload-mcp-tool.publishDocs === false`.
  - `it("rejects more than 100 ids")`.
  - Audit line: `mcpAuditLine` for a `tools/call` with `arguments: { collection: "words", ids: [1, 2] }` includes `collection` and `ids: 2` (count), never other arguments.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Add `zod`** — `pnpm --filter payload-app add zod@^3.25.50`.
- [ ] **Step 4: Implement `lib/mcpPublish.ts`** — publish: read latest version with `findByID({ draft: true, overrideAccess: false, req: local })`; if not found → `ok: false` ("nicht gefunden oder im Papierkorb"); then `update({ id, data: { ...latest, _status: "published" }, draft: false, req: local })`. Unpublish: refuse (`ok: false`, "nicht veröffentlicht") when the stored main row is not published; else `update({ id, data: { _status: "draft" }, draft: false, req: local })`. `url` from `liveHref(collection, doc)` (`lib/liveLink.ts`).
- [ ] **Step 5: Wire it** — `mcp.ts`: `mcp.tools: mcpDocTools`; `overrideApiKeyCollection` sets `defaultValue: false` on every field inside the `payload-mcp-tool` group (walk the group's fields; keep everything else). `mcpAuditLine`: add `collection` and `ids` count.
- [ ] **Step 6: Migration** `mcp_publish_tools`; columns `DEFAULT false`.
- [ ] **Step 7: Run** `tests/mcp.test.ts`, `tests/cacheStamp.test.ts`, `tests/suggestionAdopt.test.ts` — PASS.
- [ ] **Step 8: Commit** `feat(mcp): publish and unpublish words and posts on approval`.

### Task 5: `trashDocs` and `restoreDocs`

**Files:**

- Modify: `payload/src/lib/mcpPublish.ts`, migration `<timestamp>_mcp_trash_tools.ts` (generated)
- Test: `payload/tests/mcp.test.ts`

**Interfaces:**

- Consumes: `forEachDoc`, `docTarget`, `DocResult`, `mcpDocTools` from Task 4.
- Produces: `trashDocs(req, collection, ids)`, `restoreDocs(req, collection, ids)`; two more entries in `mcpDocTools`.

- [ ] **Step 1: Failing tests**:
  - `it("moves words to the trash and restores them")`: published word → `trashDocs` → not found by a normal `find`, found with `trash: true`; `restoreDocs` → found again, `_status` unchanged (still published).
  - `it("offers no delete tool")`: `tools/list` has no name starting with `delete`.
  - `it("trashing an already trashed word reports it")`.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** — trash: `update({ id, data: { ...storedDoc, deletedAt: new Date().toISOString() }, req: local })` (the stored doc as `data`: without it Payload merges onto the newest draft and a live doc comes back as that draft, fixed in 2e4bfb23); restore: `update({ id, data: { deletedAt: null }, trash: true, req: local })` (see `payload/CLAUDE.md`, Trash). `url` is `null` after trash.
- [ ] **Step 4: Migration** `mcp_trash_tools` (`DEFAULT false`), run tests — PASS.
- [ ] **Step 5: Commit** `feat(mcp): trash and restore words and posts on approval`.

### Task 6: `getStats`

**Files:**

- Create: `payload/src/lib/mcpStats.ts`
- Modify: `payload/src/mcp.ts` (append the tool), migration `<timestamp>_mcp_stats_tool.ts` (generated)
- Test: `payload/tests/mcpStats.test.ts`

**Interfaces:**

- Consumes: `loadStats(payload, range)` (`lib/statsQueries.ts`), `parseRange` (`lib/statsRange.ts`), `trending(payload, { type, days, limit })` (`lib/wordStats.ts`), `loadSearchStats(payload)` (`lib/searchStatsLoad.ts`).
- Produces: `getStats` tool with params `{ from?: string (YYYY-MM-DD), to?: string, section: z.enum(["overview", "trending", "feedback", "bon"]) }`; `bonStats(payload, range): Promise<BonStats>` where `BonStats = { games: { finished: number; playing: number }; score: { p50: number; p90: number; max: number }; bestStreak: { p50: number; max: number }; words: { word: string; slug: string | null; isReal: boolean; dealt: number; answered: number; correct: number }[] }` (sorted by `correct/answered` ascending, words with `answered >= 10` only).
- Section contents: `overview` = `loadStats` totals for the range (no visitor data); `trending` = the three `TREND_TYPES` lists, `limit: 20`, with word slug/berlinerisch; `feedback` = per-word reaction counts as `loadSearchStats` returns them, top 50 by votes; `bon` = `bonStats`. Default range: last 30 Berlin days.

- [ ] **Step 1: Failing tests** `tests/mcpStats.test.ts`:
  - `bonStats` over seeded games: counts finished/playing, per-word `dealt/answered/correct` where a card is correct when `answer === isReal`, words under 10 answers left out, no field named `visitor`, `playerName`, `token` anywhere in the JSON.
  - tool call with `section: "overview"` returns JSON with the `StatsData` totals keys.
  - Test key gets `"payload-mcp-tool": { getStats: true }`.
- [ ] **Step 2: Run** `scripts/with-env.sh pnpm cms:test -- tests/mcpStats.test.ts` — FAIL.
- [ ] **Step 3: Implement** `bonStats` as one raw SQL over `bon_games` (`jsonb_array_elements(cards)`), same style and error labelling as `statsQueries.ts`; add `bon_games.cards` to the column check in `tests/statsQueries.test.ts` if that test lists columns.
- [ ] **Step 4: Migration** `mcp_stats_tool` (`DEFAULT false`), run tests — PASS.
- [ ] **Step 5: Commit** `feat(mcp): stats tool with trends, feedback and BON analysis`.

### Task 7: Docs and full verification

**Files:**

- Modify: `payload/CLAUDE.md` (MCP section), `docs/claude/payload-features.md` (MCP section), `payload/src/mcp.ts` header comment

- [ ] **Step 1: Docs** — MCP section lists the new reads, hidden fields, the five custom tools, the per-key checkboxes (default off; tick them in the admin for the production key after deploy), the `ask` rules, and the working rule: publish/unpublish/trash/restore only after the owner approved those docs in the conversation; a batch only for the exact approved list; show the preview link first.
- [ ] **Step 2: Full verify** (repo root): `scripts/with-env.sh pnpm cms:test`, `pnpm lint`, `pnpm format:check`, `pnpm --filter payload-app exec tsc --noEmit` (or the package's typecheck script). Expected: all green; migration drift check passes (`scripts/migration-upgrade-test.sh`).
- [ ] **Step 3: Commit** `docs(mcp): document full read access and publish tools`.
- [ ] **Step 4: Tell the owner** the manual step after deploy: tick the new checkboxes on the production key in the admin.
