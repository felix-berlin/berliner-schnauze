# Handoff: Suche v1 (Stand 2026-11-29)

Branch `felix-berlin/new-search`. Plan: `docs/superpowers/plans/2026-11-27-suche-v1.md` (Tasks 1-14) und `2026-11-28-suche-v1-update.md` (Tasks 15-19). Spec: `docs/design/suche-v1/SPEC.md` (Teil A Suchseite, Teil B Schnellsuche).

## Fertig

Tasks 1-19 (Suchseite `/wort`, Filter, Mobile-Sheet, KI, Tablet 808-999, Schnellsuche-Dialog inkl. KI-Zeilen, Abnahme), Final-Fix-Wave, Re-Review `4323e3ca..HEAD` (keine Critical/Important) und dessen Minor-Fixes. Ledger lokal in `.superpowers/sdd/2026-11-27-suche-v1/` (gitignored; `final-rereview.md`, `progress.md`).

## Owner-Entscheidungen (Stand 2026-11-29)

Offen (nicht entschieden):

1. KI-Download-Zeile: Titel "Einmal dit KI-Modell laden?" ist erfunden (SPEC §21.4 gibt nur die Unterzeile); ein Test nagelt ihn fest. Ebenso erfunden: "Nochmal nach Bedeutung suchen" (KI-Zeile nach leerer Antwort) und "Wörter werden noch jeladen …" (Ansage bei Enter während des Ladens).
2. Index-Größe mit Umfrage-Shares erst mit Produktionsdaten messbar (Anteile auf 3 Stellen gerundet); Messung steht aus.
3. Produktions-CMS-Startseite: Links auf `/wort?thema=redewendungen-sprueche` selbst anpassen (steht aus).

Erledigt: 2. ERLEDIGT: KI-Antwort ohne Treffer zeigt im Dialog "Nüscht Passendet jefunden" wie die Seite (`kiNone` in `withKi`, Tests in `quick.test.ts` und `QuickSearchPanel.test.ts`). 3. ERLEDIGT: Spec §26 entschieden und eingetragen (Verlauf max. 10; gespeichert bei Treffer, Ctrl+Enter, "Wort vorschlagen", nicht bei Meinste/Footer; "Gerade beliebt" allein). Die `TODO(schnellsuche)`-Kommentare sind gelöscht. 4. ERLEDIGT: Header-Button mobil öffnet den Vollbild-Dialog (war schon so umgesetzt, E2E "quick search, mobile 390" deckt es ab). "Warum" im Dialog bleibt weg. bfcache: `QuickSearchPanel` erkennt `LanguageModel` bei `pageshow` mit `persisted` neu (Test). 5. ERLEDIGT: Tablet-Padding oben 32px / unten 72px angewendet; seitlich 24px vom Viewportrand (Seitenrand 20px + 4px in `.inner`); die Container-Queries bleiben am äußeren Container, 808px bleibt Tablet (SPEC §3.1). Chip-Umbruch bei aktivem Filter akzeptiert (834px geprüft). Die acht 834px-Baselines sind neu. 7. Barrierefreiheit: ERLEDIGT Accordion-Hover-Kontrast (Hover nutzt gestrichelte Unterstreichung statt Opacity, E2E hovert jetzt eine Zeile), Highlight ß/ss (`highlightParts` faltet, markiert das ganze ß), Nested-interactive (die Trefferzeile ist jetzt selbst das `<a role="option" tabindex="-1">`, Play ist ein `aria-hidden`-Span nur für den Zeiger; axe-Ausnahme in `wort-search.spec.ts` entfernt). Buchstaben-h2 mit `role=none` bleibt (ein echtes h2 ist in einer Listbox weiterhin nicht erlaubt). 9. SW-Cache-Name bleibt `api-search-index` (URL versioniert + `maxEntries: 1`), bewusst nicht umbenannt.

## Offen (Technik)

- Nicht getestet: echtes Chrome-`LanguageModel`, echtes Safari (nur Playwright-WebKit), Escape-`preventDefault` in Firefox/Safari. "Fokus nach Treffer-Navigation" ist wahrscheinlich obsolet (die Trefferzeile ist jetzt ein nativer Link, die Navigation ein normaler Seitenwechsel), aber nicht neu geprüft.
- Play in der Trefferzeile ist nur per Zeiger erreichbar (wie vorher; APG-Grid-Combobox wäre die Lösung, `TODO(suche)` in `HitRow.vue`).
- Index-Größe mit Produktionsdaten messen (siehe 6).
- Produktions-CMS-Startseite: Links selbst anpassen (siehe 8).
- Merge-Entscheidung.
- ERLEDIGT früher: Chromium-Gesamtlauf (BON-Rangliste-Baselines mit Route-Stub), Docker-Smoke, Re-Detect beim Öffnen. Baselines: kein 390-Dark für den Dialog; Abweichungen zu den Boards in `task-19-report.md`.

## Arbeitsweise

- Subagent-driven (Implementer, Review, Fix-Runde); Token sparen: Sonnet/Haiku für Implementer.
- E2E: Wegwerf-DB (`bsw_felix_berlin_new_search_e2e`), `NODE_ENV=production`, nie Payload-Schema-Push-Prompt beantworten, `--workers=1` für quick-search. `docs/claude/website-e2e.md` lesen.
- Nichts mit Produktionsnamen in Tests. Code englisch, UI-Texte deutsch.

## Review-Runde 2 (`0e8d6cff..HEAD`)

Alle Befunde eines PR-Reviews bearbeitet: Tablet-Padding ohne `mx.breakpoint` (`.inner` + Container-Query), `detect()` mit Sequenz-Wache und Fehlerbehalt (`detectAvailability` wirft bei unerwarteten Fehlern, der Aufrufer meldet nur online), `loadError` nicht mehr für `quickModel`-Fehler (eigener `runError`), leerer Index = Fehler statt `leer`, KI-Zeile als Wiederholen nach leerer Antwort (leere Antworten werden nicht gecacht), Live-Region sagt gleichen Text erneut an und ist die einzige Stelle (kein `role=status` am Streifen), bfcache setzt eine alte Download-Rückfrage zurück, Enter beim Laden sagt es an. Docs: Play/Zeile (§6.1, §12, §22, §24), §26-Verweise, Desktop-Maße (§3), §21.3/§21.4. Nicht geändert: Copy "Weder im Wort noch in den Bedeutungen" (meint die Gruppen "Im Wort"/"In der Bedeutung", nicht die KI).
