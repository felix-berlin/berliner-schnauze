# „Was ist neu?“ in Payload

## Ziel und Warum

Die Nutzer-Changelogs (`/changelog`, `/changelog/[version]`) kommen heute aus 92 Markdown-Dateien in `docs/user-changelog/`, die Astro per `glob` beim Build einliest. Ein neuer Eintrag braucht deshalb einen Deploy. Felix will Payload als den einen Ort für Inhalte, und ein Changelog soll ohne Deploy live gehen.

**Ziele**

- Changelogs liegen als Collection `changelogs` in Payload, bearbeitbar im Admin wie ein Magazin-Beitrag (Lexical-Richtext, Entwürfe).
- Die Website liest sie zur Laufzeit; URLs, Seitenaufbau und Texte von `/changelog` und `/changelog/[version]` bleiben gleich.
- Der Skill `user-changelog-german` legt Einträge als Entwurf über das MCP an; live geht ein Eintrag erst mit `publishDocs` nach Freigabe.
- `social-media-post-from-changelog` liest aus Payload statt aus Dateien.
- Die 92 bestehenden Einträge werden einmalig übernommen, danach ist `docs/user-changelog/` weg.

**Nicht-Ziele**

- Kein Redesign der Changelog-Seiten, keine neuen Felder (Bild, Kategorien, Tags).
- Kein Nachschreiben der fehlenden Versionen 6.1.0 bis 6.10.0 in diesem Projekt (geht danach mit dem Modus `aufholen`).
- Keine Automatik, die beim Release einen Changelog erzeugt.

**Anti-Ziele** (gilt als gescheitert, auch wenn es technisch läuft)

- `/changelog` ist in Produktion zwischenzeitlich leer oder unvollständig.
- Der Skill kann über das MCP etwas live schalten, ohne dass Felix es freigegeben hat.
- Der Skill muss Lexical-JSON von Hand bauen.

## Ansätze

|                 | Ansatz                                                                                               | Abwägung                                                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A (gewählt)** | Lexical-Richtext wie `posts`, plus eigenes MCP-Tool, das Markdown annimmt und serverseitig umwandelt | Einheitlich im Admin, Website nutzt vorhandene Lexical-Renderlogik, Skill schreibt weiter Markdown. Kostet ein eigenes Tool samt Rechte-Häkchen. |
| B               | Lexical-Richtext, Skill baut das JSON selbst und nutzt das Standard-`createChangelogs`               | Kein Zusatzcode, aber langes, fehleranfälliges JSON im Skill; die grep-Prüfung greift nicht mehr.                                                |
| C               | Markdown als einfaches Textfeld                                                                      | Skill fast unverändert, aber rohes Markdown im Admin und ein neuer Markdown-Renderer auf der Website: widerspricht „einheitlich“.                |

`posts` mitzunutzen ist verworfen: eigene URLs, Versionsfeld, würde ins Magazin rutschen.

Felix hat A gewählt.

## Design

### 1. Collection `changelogs` (payload)

Vorbild `payload/src/collections/Posts.ts`.

| Feld          | Typ      | Regeln                                                         |
| ------------- | -------- | -------------------------------------------------------------- |
| `version`     | text     | required, unique, Index, Format `x.y.z` ohne `v` (Validierung) |
| `releaseDate` | date     | required (nur Tag)                                             |
| `title`       | text     | required, `useAsTitle`                                         |
| `description` | textarea | optional, eine Zeile für die Übersicht                         |
| `content`     | richText | Default-Lexical des Projekts                                   |

- `access: draftsAccess`, `versions: { drafts: { schedulePublish: true } }`, `trash: true`, Admin-Gruppe „Inhalt“, Default-Sortierung `-releaseDate`.
- Hooks wie bei `posts`: `mcpUpdateDraftOnly`, `mcpDraftOnly`; in `STAMPED_COLLECTIONS` (`hooks/cacheStamp.ts`) aufnehmen, damit die Website-Caches beim Veröffentlichen verfallen.
- `changelogs` in `MCP_DOC_COLLECTIONS` (`lib/mcpPublish.ts`), damit `publishDocs`/`unpublishDocs`/`trashDocs`/`restoreDocs` greifen.
- MCP-Plugin: `find` und `update` für `changelogs` (Entwurf). Kein Standard-`create`: er würde handgebautes Lexical-JSON verlangen (Anti-Ziel) und wäre ein zweiter Weg neben `writeChangelog`. Anlegen im Admin bleibt davon unberührt.
- Vorschau: `PreviewCollection` (`lib/preview.ts`) um `changelogs` erweitern, Vorschau-URL `/changelog/<version>`. Der Skill zeigt diesen Link vor der Freigabe.
- Migration für Tabelle und die neuen MCP-Rechte-Häkchen (Default aus, siehe `toolsOffByDefault`).

### 2. MCP-Tools `writeChangelog` und `readChangelog`

`readChangelog(version)`: gibt `version`, `releaseDate`, `title`, `description` und den Inhalt des neuesten Entwurfs (sonst der Live-Fassung) als Markdown zurück, umgewandelt mit `convertLexicalToMarkdown` und derselben Editor-Konfiguration. Nur lesen. Damit kann der Skill einen bestehenden Eintrag komplett über das MCP überarbeiten: lesen, als Markdown ändern, mit `writeChangelog` zurückschreiben. Hin- und Rückweg müssen verlustfrei sein für alles, was die Changelogs nutzen (Test mit allen 92 Dateien beim Import).

`writeChangelog`:

Neue Datei nach dem Muster von `lib/mcpPostImages.ts`, registriert in `src/mcp.ts`.

- Parameter: `version`, `releaseDate`, `title`, `description?`, `markdown`.
- Wandelt `markdown` mit `convertMarkdownToLexical` (`@payloadcms/richtext-lexical`, mit der Editor-Konfiguration des Projekts) in Lexical um.
- Gibt es zur `version` schon einen Eintrag, wird dessen neuester Entwurf ersetzt, sonst ein neuer Entwurf angelegt. Immer `draft: true`, nie live.
- Rückgabe: id, Status `draft` (den Vorschau-Weg baut der Skill aus der id: Admin-Eintrag → „Vorschau“). Eine Audit-Zeile `[mcp] writeChangelog ...` wie bei `addPostImages` (nur Metadaten: user, version, id, ok).
- Trennlinien (`---`) und die übrigen Markdown-Elemente der bestehenden Dateien (Überschriften, Absätze, Listen, Fett, Links) müssen beim Umwandeln erhalten bleiben und auf der Website gleich aussehen wie heute.

### 3. Website

- Neuer Service `website/src/services/payload/changelogs.ts` nach dem Muster von `posts.ts`: `fetchAllChangelogs` (ttl-Cache, `siteDocs()`, sortiert nach Version absteigend wie heute) und `fetchDraftChangelog(id)` für die Vorschau. HTML über `lexicalToHtml` aus `payload-app/lexical-html`.
- `pages/changelog/index.astro` und `[version].astro` lesen aus dem Service statt `getCollection`; Markup und Klassen bleiben, `Astro.cache` bleibt.
- `website/src/services/sitemap.ts` liest die Versionen ebenfalls aus dem Service statt `getCollection("changelogs")`; `tests/unit/fixtures/sitemap-baseline.txt` bleibt gleich.
- `content.config.ts` entfällt (die Changelogs sind die einzige Content Collection).
- Fehlerverhalten (Entscheidung Claude): wie beim Magazin. Ein Payload-Fehler wirft, die Seite antwortet mit Fehler und wird nicht gecacht; es gibt keinen stillen Fallback auf eine leere Liste.
- Tests: `website/src/tests/unit/pages/changelog/*.test.ts` auf den Service umstellen; der E2E-Seed (`seed:e2e`) bekommt mehrere Changelog-Einträge, damit `changelog.spec.ts` grün bleibt.

### 4. Übernahme der 92 Einträge und Reihenfolge

Ohne Zwischenzustand mit leerer Seite, darum zwei Releases:

1. **Release 1 (nur CMS):** Collection, Migration, Tool, Vorschau. Die Website liest weiter die Dateien.
2. Nach dem Deploy: Häkchen für `writeChangelog`, `readChangelog`, `findChangelogs`, `updateChangelogs` und die Doc-Tools am Produktions-Key setzen (Felix).
3. **Import:** Ein Skript liest jede Datei, trennt Frontmatter und Body und ruft `writeChangelog` auf (idempotent über `version`, darf also wiederholt laufen). Erst gegen die Worktree-Datenbank, dann gegen Produktion. Ergebnis: 92 Entwürfe.
4. Felix prüft Stichproben in der Vorschau, dann ein `publishDocs` mit allen 92 ids (Grenze 100).

Wer: Claude führt den Produktions-Import (Schritt 3) und das `publishDocs` (Schritt 4) aus, jeweils erst nach Felix' ausdrücklichem Go für genau diesen Schritt. Das Skript muss deshalb nicht für Handbetrieb poliert sein; Ziel-URL und Key kommen wie beim MCP aus `PAYLOAD_MCP_URL`/`PAYLOAD_MCP_KEY`.

5. **Release 2 (Website):** Service, Seiten, Tests umgestellt, `docs/user-changelog/` gelöscht, beide Skills angepasst. Vor dem Löschen läuft der Import noch einmal (idempotent), damit ein Changelog, der zwischen den Releases noch als Datei entstand, nicht verloren geht (Entscheidung Claude).

### 5. Skill `user-changelog-german`

Anpassung mit `superpowers:writing-skills` (inkl. dessen Testvorgehen). Was sich ändert:

- **Speicherort:** statt `docs/user-changelog/v{VERSION}.md` ein Entwurf über `writeChangelog`. Der Text wird erst als Markdown-Datei im Scratchpad geschrieben, dort laufen Humanizer-Pass und die grep-Prüfungen (ohne die Frontmatter-Prüfungen; die Felder gehen als Tool-Parameter), dann der Aufruf.
- **Titel-Variation:** die letzten Titel per `findChangelogs` (select `version`, `title`) statt aus dem Ordner.
- **`aufholen`:** Versionen aus CHANGELOG.md gegen `findChangelogs` abgleichen.
- **`update`:** wie heute, nur über das MCP: jeden Eintrag mit `readChangelog` holen, gegen Format, Titel-Regeln und Qualitätsprüfung abgleichen, nur Abweichungen reparieren (Inhalt sonst unangetastet) und mit `writeChangelog` als Entwurf zurückschreiben. Freigabe wie bei neuen Einträgen. Die Frontmatter-Regeln entfallen, die übernimmt die Collection.
- **Abschluss:** Vorschau-Link zeigen, Freigabe abwarten, erst dann `publishDocs` (Arbeitsregel aus `payload/CLAUDE.md`).
- Hinweis, dass das MCP standardmäßig gegen Produktion schreibt (nur Entwürfe).
- `references/humanizer-pass.md`: Verweise auf `docs/user-changelog/` anpassen.

### 6. Skill `social-media-post-from-changelog`

Quelle: `readChangelog(version)` (Markdown) statt der Datei.

### 7. Doku

`payload/CLAUDE.md` (MCP-Abschnitt: neues Tool, neue Collection), `website/CLAUDE.md` falls dort Changelog-Dateien erwähnt sind, `docs/claude/payload-features.md`.

## Vom Builder zu entscheiden

- Name und Ort des Import-Skripts, ob es per HTTP gegen `/api/mcp` oder per Payload Local API läuft (Produktion nur über das MCP, Worktree-DB beliebig).
- Ob `releaseDate` als Payload-`date` oder Text gespeichert wird, solange die Seite das Datum wie heute anzeigt.
- Exakte Tool-Beschreibung (deutsch, im Stil der anderen).
- Wie die Vorschau-Route für Changelogs gebaut wird, solange sie dem bestehenden Token-Muster folgt.
