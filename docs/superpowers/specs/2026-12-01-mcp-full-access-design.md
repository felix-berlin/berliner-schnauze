# MCP: full data access, publish on approval, drafts everywhere

Date: 2026-12-01 · Status: Stage 1 implemented (PR #1987), Stage 2 implemented on `felix-berlin/mcp-drafts-everywhere` · Branch: `felix-berlin/mcp-improvments`

## Intent

The owner wants to work with Claude on Berliner Schnauze long term: maintain content, analyse data, and hand off as much
routine work as possible. Today the Payload MCP (`payload/src/mcp.ts`) only reads/writes `words` and `suggestions`, and
every write stays a draft that the owner must publish by hand in the admin. Claude cannot see posts, Themen, the start
page texts, reports, feedback or stats, so it cannot help with most of the site.

Goal: Claude sees everything that matters for content and analysis, can write drafts everywhere content lives, and can
publish (or withdraw) a draft when the owner explicitly approves that single call.

## Goals

(Bulk: larger imports/updates are expected soon. Drafts are created one call per doc with the plugin's create/update
tools; publishing takes a list.)

1. Read access over MCP to all content collections and globals, and to aggregated usage data.
2. Draft writes for every content type, including Themen, word types and all editable globals.
3. Publish / unpublish / trash / restore as their own tools, each run only after the owner approves the call.
4. Data care tools for the community inbox: word error reports and suggestions can be read and their status set.

## Non-goals

- Permanent delete of anything over MCP.
- Users, API keys, BON players (`bon-players`) over MCP.
- Media uploads over MCP (later, on demand).
- Accepting suggestions over MCP (stays refused, 403; acceptance publishes and mails).

## Anti-goals (failure even if it works)

- Personal data reaches the model: names, mail addresses, visitor/author hashes, edit keys.
- A leaked MCP key can change the public site without a key that was explicitly given publish rights.
- Claude can make something live without a visible approval by the owner.
- Enabling drafts on an existing collection/global hides or empties a public page after deploy.
- An MCP write overwrites content with no way back (no version).

## Constraints

- Payload 3, `@payloadcms/plugin-mcp` 3.94.2. It supports collections (find/create/update/delete), globals
  (find/update), and custom `tools` (zod params, handler gets `req`).
- The plugin's enabled flags are columns of the keys table (`payload-mcp-api-keys`): every new capability needs a
  migration. Custom tools get one checkbox per tool on the keys collection (group `payload-mcp-tool`,
  `createApiKeysCollection.js`); `getMcpHandler.js` registers a tool only when the key's box is ticked. Those boxes
  default to `true`: override to `false` via `overrideApiKeyCollection`, and the migration's column default must be
  `false`, or every existing key gets publish rights on deploy.
- Migrations are expand/contract (`.claude/rules/payload-migrations.md`); `cms` migrates before the new `web` starts.
- Field-level `notOverMcp` (`src/access.ts`) is the existing pattern to hide fields from MCP; reuse it.
- `mcpDraftOnly` / `mcpUpdateDraftOnly` (`hooks/mcpDraftOnly.ts`) are the existing draft guards; extend them, don't
  replace them.
- The MCP client points at production by default. Tests and development use the worktree DB
  (`PAYLOAD_MCP_URL`, `DEV_MCP_KEY`).
- Retention job and privacy policy: nothing here may keep personal data longer or expose it further.

## Approaches considered

- **Own MCP server next to Payload (REST)**: full freedom, but a second auth, second deployment, access rules twice.
  Dropped: the plugin's custom tools cover everything needed.
- **Live writes, versions as the safety net**: dropped. Versions restore content, not side effects of a publish
  (IndexNow ping, 301 redirect from a slug change via `redirectOldSlug`, editor mails, sitemap lastmod). Trash only
  covers deletes, not overwrites. Themen, word types and globals have no versions today.
- **A `confirmed: true` argument on writes**: dropped. Claude sets it itself; it proves nothing.
- **Chosen: everything in the Payload plugin, in two stages** (owner picked A over one big change). Stage 1 is
  low risk and useful at once; stage 2 holds all schema/visibility risk.

The approval mechanism is the Claude Code permission prompt: publish-type tools are never put in an allowlist, so every
call shows the owner tool name and arguments. Server side, a separate per-key publish capability makes sure only a key
that was given that right can publish at all.

## Stage 1: read everything, control publishing

### Reads (find only)

| Source                                                                    | MCP                         | Hidden fields (`notOverMcp`)                                                          |
| ------------------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------- |
| `posts`, `themen`, `word-types`, `pages`, `redirects`                     | find                        | none                                                                                  |
| globals `home`, `word-page`, `anki`, `company`, `navigation`, `affiliate` | find                        | none                                                                                  |
| `comments` (Jeschichten)                                                  | find                        | `authorName`, `authorTag`, `editKeyHash` (pseudonym stays)                            |
| `reports` (Fehler melden)                                                 | find + update (status only) | `email`                                                                               |
| `suggestions`                                                             | as today                    | as today                                                                              |
| `bon-games` (to improve the game)                                         | find                        | `visitor`, `token`, `player`, `playerName` (cards, batches, results, timestamps stay) |

Not exposed: `users`, `media` (read could come later), `bon-players`, `comment-votes`, `comment-reports`, `word-feedback`
raw rows (visitor hash), `word-stats` raw rows, `cache-stamp`.

### Stats tool (custom tool, read-only)

One tool, e.g. `getStats`, that returns aggregated numbers by reusing the existing admin stats code
(`lib/statsQueries.ts` `loadStats`, `lib/statsMetrics.ts` `METRICS`, `lib/searchStatsLoad.ts`, `lib/wordStats.ts`
`trending()`), with a range argument like the admin view (`lib/statsParams.ts`/`statsRange.ts`). Also per-word feedback
counts (as `components/WordFeedbackCounts` shows them), never the visitor hash. Plus BON game aggregates for game
design: finished vs. abandoned games, score/streak distribution, and per-word (per card) answer and error rates, so
analysis does not need to page through every game row. Exact shape: builder's call, keep it
to what the admin stats page already computes.

### Publish control tools (custom tools)

- `publish({ collection, ids })`: publishes the latest draft of each doc as is. Stage 1: `words`, `posts`. Takes a
  list (owner wants bulk for larger imports/updates), capped (e.g. 100 per call, builder's call); the permission prompt
  shows the whole list. Per-doc result (published / refused with reason); one failing doc does not roll back the
  others. Side effects stay per doc (redirects, derived fields); the cache stamp and IndexNow run once per doc (one
  local request per id), not once per call. Built as `publishDocs` (and `unpublishDocs`, `trashDocs`, `restoreDocs`
  below), ids de-duplicated. A batch where every doc failed is returned with `isError`.
- `unpublish({ collection, ids })`: sets the doc back to draft (withdraws it from the site).
- `trash({ collection, ids })` / `restore({ collection, ids })` (built as `trashDocs` / `restoreDocs`): soft delete and
  restore for collections with `trash: true`. Permanent delete is not offered. Unlike publish/unpublish they do not
  check for a queued schedule.

Rules:

- The per-key gate is the plugin's own tool checkbox (see Constraints), default off for every key.
- The draft guards refuse Local API calls made with the MCP request (`req.payloadAPI === "MCP"`). The tools therefore
  run every doc with a fresh `createLocalReq` (as the key's user, access still enforced), which the guards never see
  as MCP; plain MCP arguments cannot create such a request. Publish/unpublish also refuse a doc with an unfinished
  `schedulePublish` job (it would undo the change later).
- The draft guards stay: create/update over MCP still only write drafts. Only these tools change what is live.
- `publish` publishes exactly the stored latest draft, no data argument, so what the owner previewed is what goes live.
- Each tool returns the public URL (via `lib/liveLink.ts`) and, for `publish`, a short diff summary vs. the last
  published version if cheap; otherwise the preview link. Builder's call.
- Audit: the `[mcp]` line of the call carries the tool, collection and the integer ids; each tool also logs one line
  with the user and the ids that worked or failed (metadata only). Unexpected errors go to the cms log, the caller
  only sees a generic message for them.
- `publish` runs through the normal Local API path so all existing hooks run (cache stamp, IndexNow, redirects,
  derived fields, suggestion lock).

### Approval in the client (owner decisions, 2026-12-01)

- **One key.** The existing production key (shared by all worktrees and Orca workers) gets the publish tool boxes; no
  second key or MCP server entry.
- **`ask` rules, checked in.** The project `.claude/settings.json` gets `ask` rules for the `publish`, `unpublish`,
  `trash` and `restore` tools, so every session in every worktree prompts. Sessions often run in auto mode: before
  building, verify that `ask` rules still prompt in auto mode (Claude Code docs / a quick test). If they do not, stop and
  add a server-side gate before shipping the publish tools; do not ship them on trust.
- **Verified 2026-12-01** (https://code.claude.com/docs/en/permissions): ask rules "still prompt you … even in auto
  mode". Not in `bypassPermissions` (it skips prompts) and not for a call an installed mod approves: never run sessions
  holding the publish key in `bypassPermissions`.

### Prompting rule for Claude (repo docs)

Add to `payload/CLAUDE.md` (MCP section): publish/unpublish/trash/restore only after the owner said so for those docs
in the conversation; a batch only for the exact list the owner approved; show the preview link first.

## Stage 2: drafts everywhere

- `themen`, `word-types`, and globals `home`, `word-page`, `anki`, `company`, `navigation`, `affiliate` get
  `versions: { drafts: true }` and `pages` (`drafts: true`, `maxPerDoc: 50`; owner decision of 2026-12-01).
- MCP gets update (drafts only) for all of them and for `posts`; `posts` and `themen` also create.
- `publish`/`unpublish` extend to these collections and to globals (globals: the separate tool `publishGlobal({ global })`, no unpublish or trash).
- Draft guards (`mcpDraftOnly`, `mcpUpdateDraftOnly`) are attached to every MCP-writable collection. Globals need
  their own beforeOperation-style guard: the plugin's global update tool passes `draft` through with default `false`
  (`tools/global/update.js`), a beforeChange check alone is not enough.

Must hold for stage 2:

1. **No page empties after deploy.** The migration that adds drafts marks every existing row `_status = 'published'`
   and, for the collections, creates the matching latest version rows (globals fall back to the main row), so `draftsAccess`/`siteRead()` keep showing them. Verified with
   `scripts/migration-upgrade-test.sh` and `scripts/migration-dryrun.sh` on a prod backup.
2. **The site reads only published data.** Collections: every site query for `themen`/`word-types` goes through
   `siteRead()`/`siteDocs()` (check each). Globals: `website/src/services/payload/site.ts` calls `findGlobal` without
   `draft`, which returns the published version; confirm that holds with drafts on, and that `draftsAccess` (or an
   equivalent read rule) is set on the globals.
3. **Draft preview** covers Themen and the start page if cheap (`/api/preview`); otherwise the owner reviews drafts in
   the admin. Builder's call, say which.
4. **Cache stamp**: done in Stage 1 (`rememberDraftSave` in `hooks/cacheStamp.ts`): draft saves don't stamp,
   publish/unpublish do. Stage 2 only adds the collections/globals that get drafts to that list.
5. Rolling release: old `web` must keep working against the migrated schema (expand only).

## Tests

- `payload/tests/mcp.test.ts` extended: hidden fields never appear in find results (comments, reports); draft guards
  refuse live writes on every newly writable collection/global; publish tools refuse without the key capability; publish
  publishes the stored draft and runs hooks; trash/restore round trip; no permanent delete tool exists.
- Stage 2: migration upgrade test (existing data stays visible), site unit tests for published-only global reads.

## Left to the builder

- Tool names and exact argument shapes (keep them few and obvious).
- Stats tool output format.
- Whether publish returns a diff or a preview link.
- How to gate custom tools per key, depending on what the plugin offers.
- Order of tasks inside each stage.
