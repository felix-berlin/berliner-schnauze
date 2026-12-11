# Quellen (`sources`) für Vorschläge — Plan (Issue #2009)

Status: umgesetzt. Abweichungen: Die Regel „Text oder Link, Link http(s)“ liegt als `sourceError` in `payload/src/lib/sources.ts` (Export `payload-app/sources`) und wird von Payload und Zod geteilt (kein `z.url()`); das alte `facts[].source` bleibt bis zum Contract-Release (#2017) schreibgeschützt bestehen; neue Dateien: `SourcesField.vue`, `lib/sourceList.ts`, `SourceLink.astro`.

Scope: Vorschläge vom Typ `word` und `fact`. `example` und `related` bleiben draußen (Beispielsätze sind meist
selbst formuliert, eine Relation ist eine sprachliche Einordnung; `sources` lässt sich später am Array nachziehen).

## Entscheidungen

- Format eines Eintrags: `{ text?: string (≤ 200), url?: string (http/https, ≤ 500) }`, mindestens eines gesetzt.
  Höchstens 3 Einträge pro Vorschlag.
- Neues Feld `words.sources` (gleiches Format) für Quellen am Wort selbst. `words.facts[].sources` löst
  `facts[].source` ab (das alte Feld bleibt bis zum Contract-Release).
- Expand/Contract: Release 1 legt `sources` an, kopiert `facts[].source` nach `facts[].sources[].text`, die Anzeige
  liest beide. Das Entfernen von `facts[].source` ist ein Follow-up-Release (Rolling Release: altes `web` liest noch
  `source`).
- Spam-Schutz: Turnstile (`parseSubmission`) deckt die Formulare schon ab. Dazu Längen- und Anzahl-Limits, `url` nur
  http/https. Nichts wird ohne Redaktion veröffentlicht, daher kein `nofollow`, aber immer `noopener noreferrer`.

## Schritte

1. **Limits und Schema** — `payload/src/lib/submissionLimits.ts`: `SOURCE_TEXT_MAX`, `SOURCE_URL_MAX`,
   `SOURCES_MAX`. Gemeinsames Zod-Schema `sourcesField` in `website/src/utils/submissionSchema.ts`
   (`text`/`url` getrimmt, `url` per `z.url()` plus Protokollprüfung, `refine`: eins von beiden).
2. **Collections** — `Suggestions.ts`: Array `sources` (nur sichtbar bei `word`/`fact`), Validierung mit gleicher
   Regel. `Words.ts`: `sources` am Wort und an `facts[]`, `facts[].source` bleibt vorerst (Beschreibung „veraltet“).
   `generate:types`, `cms:migrate:create`, Migration mit Datenkopie und `down`.
3. **Einreichung** — `website/src/pages/api/contribute.ts` (Fakt) und `suggestWordSchema.ts` (Wort): `sources`
   optional. Formulare `ContributeForm.vue` und Wort-vorschlagen-Formular: Zeilen mit Text und Link, „Quelle
   hinzufügen“ bis 3, Hinweis was als Quelle gilt (Buch, Wörterbuch, Webseite).
4. **Admin und Mail** — Vorschlag im Admin zeigt/bearbeitet `sources`; Redaktionsmail listet sie.
5. **MCP** — `payload/src/mcp.ts`: `findSuggestions` liefert `sources`, `updateSuggestions` setzt sie, Feldbeschreibung
   ergänzen.
6. **Übernehmen** — `suggestionEntry.ts` und `adoptSuggestion.ts`: `sources` in `facts[].sources` bzw. `words.sources`
   kopieren (idempotent wie bisher).
7. **Anzeige** — `WordFactsCard.astro` und `WordPage.astro`: Quellen mit Link als `<a rel="noopener noreferrer"
   target="_blank">`, ohne Link als Text; Fallback auf altes `facts[].source`. `wordPage.ts`-Service liest die Felder.
8. **Tests** — Schema (nur Text, nur URL, beides, keins, `javascript:`, zu lang, > 3), Route `contribute`/`suggest-word`,
   Übernahme (Fakt und Wort, doppelt übernehmen), Anzeige (Link, Text, Altfeld), Migration (`migration-upgrade-test.sh`).
9. **Abschluss** — `pnpm lint`, Typecheck gezielt, Unit-Tests, Coverage der geänderten Dateien, `website/CLAUDE.md`
   und `payload/CLAUDE.md` bei Bedarf ergänzen, Commit `feat(word): …`.

## Follow-up (eigenes Issue)

`facts[].source` entfernen (Contract), sobald kein laufender Code es mehr liest.
