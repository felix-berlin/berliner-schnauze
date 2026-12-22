# Header und Hauptmenü v1: Entscheidungen

## Aus SPEC Abschnitt K (Felix, 22. Dezember 2026)

1. **Wortseite:** Der Header verhält sich dort wie überall und kommt beim Hochscrollen zurück (SPEC F1).
2. **Breite:** Inhalt von Header und Menü höchstens 1160px. Seiten, die noch bis 1366px gehen, beginnen vorerst links vom Schriftzug.
3. **„App installieren“** fehlt, wenn der Browser es nicht kann oder die App schon installiert ist.

## Aus der Bestandsaufnahme (Felix, 22. Dezember 2026)

4. **Fokus:** Nur Tastaturfokus (`:focus-visible`) hält den Header sichtbar, ein Mausklick nicht.
5. **Aktueller Buchstabe (Themen):** `themaList.ts` rechnet weiter mit `--site-header-height`, nicht mit dem Versatz. Abweichung von SPEC F, im Browser prüfen.
6. **Farben:** Neue semantische Tokens mit genau den Werten aus SPEC B (Abweichung von „keine neuen Tokens“), keine Grundfarben in Komponenten.
7. **Fraktur-Preload:** `--font-berliner` wird nur auf Seiten mit Fraktur im ersten Bild vorgeladen (Unterstützen, Anki, Themen, Magazin, Changelog, Spiel).
8. **Schnitt:** Alles in einem Pull Request.

## Aus der Umsetzung (Abweichungen von SPEC und Prompt, zur Prüfung)

- **Scrollsperre** per CSS (`html:has(#dropdown-main-menu:popover-open)`) statt `useScrollLock`: zwei JS-Sperren auf `<html>` stellen sich beim Wechsel Menü zu Suche (`/`) gegenseitig falsch wieder her.
- **Schatten unter dem Menü** ist ein neuer Token `--shadow-nav-panel` (SPEC D), die Farben sind `--color-nav-*` (Entscheidung 6).
- **Abstände** ohne passenden Token nehmen die nächste Stufe (40px wird 32px).
- **E2E-Menütitel:** der Seed in `payload/` hat noch „Wort Index“ und „nicht?“, er bleibt unverändert. Die Titel aus SPEC E kommen aus dem CMS.

