# Handoff: Suche v1 (Stand 2026-11-29)

Branch `felix-berlin/new-search`. Plan: `docs/superpowers/plans/2026-11-27-suche-v1.md` (Tasks 1-14) und `2026-11-28-suche-v1-update.md` (Tasks 15-19). Spec: `docs/design/suche-v1/SPEC.md` (Teil A Suchseite, Teil B Schnellsuche).

## Fertig

Tasks 1-19 (Suchseite `/wort`, Filter, Mobile-Sheet, KI, Tablet 808-999, Schnellsuche-Dialog inkl. KI-Zeilen, Abnahme), Final-Fix-Wave, Re-Review `4323e3ca..HEAD` (keine Critical/Important) und dessen Minor-Fixes. Ledger lokal in `.superpowers/sdd/2026-11-27-suche-v1/` (gitignored; `final-rereview.md`, `progress.md`).

## Offen für morgen (Owner-Entscheidungen)

1. KI-Download-Zeile: Titel "Einmal dit KI-Modell laden?" ist erfunden (SPEC §21.4 gibt nur die Unterzeile); ein Test nagelt ihn fest.
2. KI-Antwort ohne Treffer zeigt im Dialog wieder die Angebotszeile; die Seite zeigt "Nüscht Passendet jefunden".
3. Spec §26: Verlauf max. 10 (`TODO(schnellsuche):`); gespeichert werden Ctrl+Enter und "Wort vorschlagen", nicht Meinste-Pills/Footer-Links. Header-Button mobil = Vollbild-Dialog (TODO in `QuickSearch.vue`). "Gerade beliebt" im Leerzustand.
4. KI-Zeile "Warum" im Dialog bleibt wie auf der Seite weg (`TODO(schnellsuche)` in `withKi`); Dialog erkennt `LanguageModel` nur beim Öffnen, kein bfcache-Re-Detect.
5. Tablet: Container-Padding 32/24 aus §3.1 nicht angewendet; Chips brechen bei aktivem Filter in zweite Zeile.
6. Index-Größe mit Umfrage-Shares erst mit Produktionsdaten messbar (Anteile auf 3 Stellen gerundet).
7. Nested-interactive in der Trefferzeile (axe teilweise deaktiviert), Buchstaben-h2 mit `role=none`, Highlight ß/ss, Accordion-Hover-Kontrast.
8. Produktions-CMS-Startseite: Links auf `/wort?thema=redewendungen-sprueche` selbst anpassen.
9. SW-Cache-Name bleibt `api-search-index` (URL versioniert + `maxEntries: 1`), bewusst nicht umbenannt.

## Offen für morgen (Technik)

- ERLEDIGT: Chromium-Gesamtlauf, 4 BON-Rangliste-Screenshots rot. Ursache: `bon-game.spec.ts` spielt Runden in die gemeinsame E2E-DB, die Rangliste änderte Zeilen und Seitenhöhe (nicht dieser Branch). Der Visual-Baseline-Test liefert jetzt eine feste Liste (Route-Stub), vier Baselines neu erzeugt.
- Nicht getestet: echtes Chrome-`LanguageModel`, echtes Safari (nur Playwright-WebKit), Escape-`preventDefault` in Firefox/Safari, Fokus nach Treffer-Navigation.
- ERLEDIGT: Docker-Smoke gelaufen, bestanden (alle Routen, Header, Redirects).
- ERLEDIGT: Minor 4 (KI-Verfügbarkeit beim Öffnen neu erkennen) hat einen Test in `QuickSearchPanel.test.ts` (rot ohne den Re-Detect).
- Nach Fix-Runde 2 kein weiterer Review.
- Baselines: kein 390-Dark für den Dialog; Abweichungen zu den Boards in `task-19-report.md`.
- Danach: Merge-Entscheidung.

## Arbeitsweise

- Subagent-driven (Implementer, Review, Fix-Runde); Token sparen: Sonnet/Haiku für Implementer.
- E2E: Wegwerf-DB (`bsw_felix_berlin_new_search_e2e`), `NODE_ENV=production`, nie Payload-Schema-Push-Prompt beantworten, `--workers=1` für quick-search. `docs/claude/website-e2e.md` lesen.
- Nichts mit Produktionsnamen in Tests. Code englisch, UI-Texte deutsch.
