# Changelogs in Payload Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Die Nutzer-Changelogs kommen aus der Payload-Collection `changelogs` statt aus `docs/user-changelog/*.md`; Skills schreiben/lesen über zwei MCP-Tools.

**Architecture:** Collection nach dem Muster `posts` (Entwürfe, Lexical). Zwei eigene MCP-Tools (`writeChangelog`, `readChangelog`) wandeln Markdown ⇄ Lexical serverseitig mit `@payloadcms/richtext-lexical`. Website liest per Local API über einen ttl-Service wie `posts.ts`. Zwei Releases: R1 = CMS (Branch `felix-berlin/was-ist-neu-to-payload`), R2 = Website + Skills (gestapelter Branch `felix-berlin/was-ist-neu-website`).

**Tech Stack:** Payload 3 (Postgres, plugin-mcp, richtext-lexical), Astro 5 SSR, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-16-changelog-in-payload-design.md`

## Global Constraints

- `version` Format `^\d+\.\d+\.\d+$`, unique, ohne `v`.
- MCP schreibt nur Entwürfe; live nur via `publishDocs` nach Felix' Freigabe. Produktions-Import und `publishDocs` nur nach ausdrücklichem Go.
- Neue MCP-Häkchen default aus (`toolsOffByDefault`), eine Migration dafür.
- Migrationen expand-only; `down` funktioniert.
- Code, Kommentare, Tests englisch; Tool-Beschreibungen und UI deutsch.
- Seiten-Markup/Klassen/Texte von `/changelog` und `/changelog/[version]` unverändert.

## Review Focus

1. Markdown mit `---`, Fett, Links, verschachtelten Listen: Hin- und Rückweg verlustfrei (Task 2: Round-Trip-Test über alle 92 Dateien).
2. `writeChangelog` zweimal mit derselben Version: genau ein Doc, neuester Entwurf ersetzt, Live-Fassung unverändert (Task 2).
3. Ungültige Version (`v6.0.0`, `6.0`): 400, nichts geschrieben (Task 2).
4. Payload-Fehler auf `/changelog`: wirft, keine leere Liste im Cache (Task 4, Unit-Test des Service).
5. Vorschau-Link eines Changelog-Entwurfs öffnet `/changelog/<version>` mit dem Entwurf, nicht gecacht (Task 4).

---

### Task 1: Collection `changelogs`, Vorschau, Cache-Stamp, Doc-Tools, Migration

**Files:**

- Create: `payload/src/collections/Changelogs.ts`
- Modify: `payload/src/payload.config.ts` (collections), `payload/src/hooks/cacheStamp.ts` (`STAMPED_COLLECTIONS`), `payload/src/lib/mcpPublish.ts` (`MCP_DOC_COLLECTIONS`), `payload/src/lib/preview.ts` (`PreviewCollection`, `readPreviewToken`), `payload/src/mcp.ts` (`collections.changelogs: { find, update }`)
- Create: migration via `pnpm cms:migrate:create changelogs`
- Test: `payload/tests/access.test.ts`, `payload/tests/preview.test.ts`, `payload/tests/mcp.test.ts` (DRAFT_WRITES/READ_ONLY)

**Interfaces:**

- Produces: collection slug `changelogs`, fields `version: string`, `releaseDate: string (date)`, `title: string`, `description?: string`, `content?: Lexical`; type `Changelog` in `payload-types`; `PreviewCollection = "posts" | "words" | "changelogs"`.

- [ ] Test: `readPreviewToken` akzeptiert `changelogs.<id>`; access test: anonymous liest nur veröffentlichte Changelogs (Muster der posts-Fälle).
- [ ] Collection: `draftsAccess`, drafts + schedulePublish wie posts, `trash`, Gruppe „Inhalt“, `useAsTitle: "title"`, `defaultSort: "-releaseDate"`, hooks `mcpUpdateDraftOnly`/`mcpDraftOnly`/`preserveOnTrash`, `admin.preview: previewUrl("changelogs")`, `version` validate regex, `releaseDate` `date` mit `pickerAppearance: "dayOnly"`.
- [ ] `generate:types`, `cms:migrate:create changelogs`; Migration enthält Tabelle + neue Key-Spalten (`changelogs_find`, `changelogs_update`, Tool-Spalten erst in Task 2 → gleiche Migration neu erzeugen, nachdem Task 2 steht).
- [ ] `scripts/with-env.sh pnpm cms:test` für access/preview/cacheStamp/mcp → PASS.
- [ ] Commit `feat(changelog): add changelogs collection`.

### Task 2: MCP-Tools `writeChangelog` / `readChangelog`

**Files:**

- Create: `payload/src/lib/mcpChangelog.ts`
- Modify: `payload/src/mcp.ts` (tools)
- Test: `payload/tests/mcpChangelog.test.ts` (Round-Trip über `docs/user-changelog/*.md`), `payload/tests/mcp.test.ts` (Tool-Aufrufe)

**Interfaces:**

- Produces: `markdownToChangelog(markdown: string, config): Promise<SerializedEditorState>`, `changelogToMarkdown(state, config): Promise<string>`; Tool `writeChangelog({ version, releaseDate, title, description?, markdown })` → `{ id, version, status: "draft", ok: true }` bzw. `isError`; Tool `readChangelog({ version })` → `{ id, version, releaseDate, title, description, markdown, status }`.

- [ ] Test Round-Trip: für jede Datei Body → Lexical → Markdown; normalisiert (Whitespace) gleich dem Original-Body; mind. ein `horizontalrule`-Node pro Datei mit `---`.
- [ ] Test Tools: write legt Entwurf an (`_status: "draft"`), zweiter write derselben Version → 1 Doc, Titel aktualisiert; nach publish + write bleibt Live-Titel alt; `v6.0.0` → Fehler, 0 Docs; read gibt Markdown des Entwurfs; Key ohne Häkchen → Tool nicht gelistet.
- [ ] Implementierung: `convertMarkdownToLexical`/`convertLexicalToMarkdown` mit `editorConfigFactory.default({ config })`; Upsert per `find` auf `version` (`draft: true`, `trash: true` ausschließen), `create`/`update` mit `draft: true`, `overrideAccess: false`, `req`. Audit-Zeile wie addPostImages.
- [ ] Migration aus Task 1 neu erzeugen (Tool-Spalten), Tests grün.
- [ ] Commit `feat(changelog): mcp tools to write and read changelogs as markdown`.

### Task 3: Import-Skript

**Files:**

- Create: `scripts/import-changelogs.ts` (MCP-HTTP, `PAYLOAD_MCP_URL`/`PAYLOAD_MCP_KEY`, ruft `writeChangelog` pro Datei; `--dry-run` listet nur)

- [ ] Gegen Worktree-CMS laufen lassen: 92 ok, zweiter Lauf idempotent (92 ok, keine neuen Docs).
- [ ] Commit `feat(changelog): import script for user changelog files`.

### Task 4: Website liest aus Payload (Branch R2)

**Files:**

- Create: `website/src/services/payload/changelogs.ts`
- Modify: `website/src/pages/changelog/index.astro`, `[version].astro`, `website/src/services/sitemap.ts`, `website/src/pages/api/preview.ts`
- Delete: `website/src/content.config.ts`, `docs/user-changelog/`
- Modify: `payload/src/seed/e2e.ts` (3 Changelogs)
- Test: `website/src/tests/unit/pages/changelog/*.test.ts`, Service-Test, `website/src/tests/unit/pages/api/preview.test.ts`, E2E `changelog.spec.ts`

**Interfaces:**

- Produces: `type SiteChangelog = { id; version; slug /* = version */; releaseDate; title; description?; html: string }`, `fetchAllChangelogs(): Promise<SiteChangelog[]>` (ttl 60 s, `siteDocs()`, Sortierung numerisch absteigend), `fetchDraftChangelog(id): Promise<SiteChangelog | undefined>`.

- [ ] Tests auf Service-Mock umstellen; Fehler im Service propagiert.
- [ ] Seiten: `previewDraft(Astro, "changelogs", version, fetchDraftChangelog)` in `[version].astro`; Inhalt `<Fragment set:html={html} />`.
- [ ] preview API: `changelogs` → `/changelog/<version>`.
- [ ] Unit + E2E grün.
- [ ] Commit `feat(changelog): read user changelogs from payload`.

### Task 5: Skills und Doku (Branch R2)

- [ ] `user-changelog-german` mit `superpowers:writing-skills` anpassen (Speicherort, Titel-Variation, aufholen, update über read/write, Freigabe), `references/humanizer-pass.md`.
- [ ] `social-media-post-from-changelog`: Quelle `readChangelog`.
- [ ] `payload/CLAUDE.md` MCP-Abschnitt, `docs/claude/payload-features.md`.
- [ ] Commit `docs(changelog): skills write changelogs via payload mcp`.

### Task 6: Produktion (nur nach Go)

- [ ] Nach R1-Deploy und Häkchen: Import gegen Produktion (Go 1), Vorschau-Stichproben, `publishDocs` 92 ids (Go 2), dann R2 mergen (Import vorher noch einmal laufen lassen).
