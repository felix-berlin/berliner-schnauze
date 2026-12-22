# Auftrag für Claude Code: Einstellungen v1

Setze in berliner-schnauze.wtf (Repo `felix-berlin/berliner-schnauze`, Astro + Vue + Payload) die Seiten `/settings` und `/settings/cache` nach `SPEC.md` neu um. Leg `SPEC.md`, `PROMPT.md` und `assets/` nach `docs/design/einstellungen-v1/`.

## Schritt 1: Bestandsaufnahme (ohne /goal)

Lies `SPEC.md` ganz, dann `assets/` als Sichtvergleich. Für exakte CSS-Werte `design/EinstellungenV1.dc.html`. Lies außerdem `website/CLAUDE.md` und die passenden Regeln in `.claude/rules/` (Styles, Tests, PWA).

Zeig mir dann, bevor du etwas einbaust:
- Ob sich an den Dateien aus SPEC Abschnitt M seit Commit `0011f01` etwas geändert hat.
- Je Befund aus SPEC Abschnitt J: stimmt er noch, mit Datei und Zeile. Befund 4 (Frist der Wortliste) und 5 (Bildgröße) bitte wirklich ausprobieren.
- Welche Komponenten du behältst, ersetzt und löschst.
- Wie du „Alles neu laden“ gegen einen echten Build testest, inklusive einer Datei, die nicht mehr geladen werden kann.

Kläre mit mir die offenen Punkte aus SPEC Abschnitt K und halte die Antworten in `docs/design/einstellungen-v1/DECISIONS.md` fest. Was ich nicht entscheide, bleibt `TODO(settings):`.

## Schritt 2: Umsetzung mit /goal

```text
/goal /settings und /settings/cache sind nach docs/design/einstellungen-v1/SPEC.md und DECISIONS.md umgesetzt. Erfüllt ist das Ziel erst, wenn im Chat steht:
1. Jeder der 19 Punkte aus SPEC Abschnitt L einzeln als erledigt, jeweils mit Datei und Zeilennummer oder Testname als Beleg.
2. Die letzte Ausgabe von pnpm typechecking, pnpm test:unit, pnpm format:check, lint:js:check und lint:style:check (website), jeweils mit Exit 0, dazu settings.spec.ts grün.
3. Die Ausgabe eines Tests, der zeigt: "Alles neu laden" lässt bei einem Netzfehler die App-Dateien stehen, und kein Weg auf der Seite löscht workbox-precache.
4. Ein grep, der zeigt, dass Name, E-Mail und Suchbegriffe in keinem trackEvent- oder console-Aufruf vorkommen und dass unregister() nirgends aufgerufen wird.
5. Eine Liste aller TODO(settings):-Marker mit Datei und Zeile, mindestens einer für jeden Punkt aus SPEC Abschnitt K, den ich in Schritt 1 nicht entschieden habe.
6. Die Ausgabe von git diff --stat, in der nur die in SPEC Abschnitt M oder in DECISIONS.md genannten Dateien, neue Komponenten für diese Seiten, Tests und docs/design/einstellungen-v1 vorkommen.
7. Ein grep über die Seitentexte, der zeigt, dass kein "wir", "uns", "unser", kein großes "Du/Dein/Dir/Dich" mitten im Satz, kein "᛫", kein Gedankenstrich und keine Emojis vorkommen.
Oder stoppe nach 20 Durchgängen und liste auf, welche Punkte offen sind und warum.
```

## Regeln
- Texte wörtlich aus der SPEC. Keine Zahlen aus dem Entwurf übernehmen, alle werden gemessen.
- Der Abschnitt Benachrichtigungen bleibt ausgeblendet, solange nichts verschickt wird. Kein Server-Teil in diesem Auftrag.
- Speicherschlüssel nicht umbenennen, sonst verlieren Besucher ihre Daten.
- In Tests nur erfundene Namen und Adressen (`example.org`). Keine Zugangsdaten in Code, Tests oder Chat.
- Nur lokal testen, nie mit der Matomo-ID der Produktion.
- Jede sichtbare Änderung hell und dunkel, bei 390 und 1280px prüfen.
