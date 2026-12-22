# Auftrag für Claude Code: Anki v1

Setze in berliner-schnauze.wtf (Repo `felix-berlin/berliner-schnauze`, Astro + Vue + Payload) die Seite `/anki` nach `SPEC.md` neu um. Leg `SPEC.md` und `PROMPT.md` nach `docs/design/anki-v1/`, wie bei `unterstuetzen-v1`.

## Schritt 1: Bestandsaufnahme (ohne /goal)

Lies zuerst `SPEC.md` ganz, dann `assets/` als Sichtvergleich. Für exakte CSS-Werte und den Ablauf der Übungskarte `design/AnkiV1.dc.html`. Lies außerdem `website/CLAUDE.md`, `payload/CLAUDE.md`, `docs/design/unterstuetzen-v1/DECISIONS.md` und `.claude/rules/website-styles.md`, `payload-globals.md`, `payload-migrations.md`, `website-testing.md`.

Zeig mir dann, bevor du etwas einbaust:
- Ob sich seit Commit `0011f01` an den in SPEC Abschnitt N genannten Dateien etwas geändert hat, das der Spec widerspricht.
- Ob jedes Token aus SPEC Abschnitt B existiert und passt, und deinen Vorschlag für die vier fehlenden.
- Welche Komponenten von `/unterstuetzen` und `components/accordion` du wiederverwendest.
- Welche Dateien und Tests wegfallen und wer sie sonst noch nutzt.
- Deinen Plan für das Global `anki` samt Migration.

Kläre mit mir die offenen Punkte aus SPEC Abschnitt L und halte die Antworten in `docs/design/anki-v1/DECISIONS.md` fest. Was ich nicht entscheide, bleibt `TODO(anki):`.

## Schritt 2: Umsetzung mit /goal

```text
/goal /anki ist nach docs/design/anki-v1/SPEC.md und DECISIONS.md umgesetzt. Erfüllt ist das Ziel erst, wenn im Chat steht:
1. Jeder der 19 Punkte aus SPEC Abschnitt M einzeln als erledigt, jeweils mit Datei und Zeilennummer oder Testname als Beleg.
2. Die letzte Ausgabe von pnpm typechecking, pnpm test:unit, pnpm format:check, lint:js:check und lint:style:check (website), pnpm tokens:check (website) und lint:check (payload), jeweils mit Exit 0, dazu die E2E-Specs für /anki und global-footer.spec.ts grün.
3. Eine Liste aller TODO(anki):-Marker mit Datei und Zeile, mindestens einer für jeden Punkt aus SPEC Abschnitt L, den ich in Schritt 1 nicht entschieden habe.
4. Die Ausgabe von git diff --stat, in der nur die in SPEC Abschnitt N oder in DECISIONS.md genannten Dateien, neue Komponenten der Seite samt Styles und Tests, die Migration mit den erzeugten Payload-Typen und docs/design/anki-v1 vorkommen.
5. Ein grep über website/src/pages/anki.astro und components/anki ohne Tests, der zeigt, dass 603, 5.902, 5.299 und 5,99 nirgends fest im Code stehen.
6. Ein grep über die geänderten Seitentexte, der zeigt, dass kein "wir", "uns", "unser", kein großes "Du/Dein/Dir/Dich" mitten im Satz, kein "᛫", kein Gedankenstrich und keine Emojis vorkommen.
Oder stoppe nach 25 Durchgängen und liste auf, welche Punkte offen sind und warum.
```

## Regeln
- Texte wörtlich aus der SPEC. Zahlen und Preis immer berechnen.
- Checkout-Link, Lite-Link und die Matomo-Aktionen `Download Lite`, `Click Buy Full`, `Demo Flip` und `Purchase Full` nicht umbenennen.
- Nichts in der Produktion ändern: Der Payload-MCP zeigt standardmäßig auf die Produktion. Bild und neue CMS-Texte trage ich nach dem Deployment selbst im Admin ein. Gib mir dafür am Ende eine Liste, welches Feld welchen Text bekommt.
- Keine Zugangsdaten und keine personenbezogenen Daten in Code, Tests oder Chat.
- Jede sichtbare Änderung hell und dunkel, bei 390 und 1280px prüfen.
