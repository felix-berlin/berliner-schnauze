# Auftrag für Claude Code: Unterstützen v1

Setze in berliner-schnauze.wtf (Repo `felix-berlin/berliner-schnauze`, Astro + Vue + Payload) die Seite `/spenden` nach `SPEC.md` neu um. Leg `SPEC.md` und `PROMPT.md` nach `docs/design/unterstuetzen-v1/`, wie bei `themen-v1`.

## Schritt 1: Bestandsaufnahme (ohne /goal)

Lies zuerst `SPEC.md` ganz, dann `assets/` als Sichtvergleich. Für exakte CSS-Werte `design/UnterstuetzenV1.dc.html`. Lies außerdem `website/CLAUDE.md`, `payload/CLAUDE.md` und `.claude/rules/website-styles.md`, `payload-globals.md`, `payload-migrations.md`, `website-testing.md`.

Zeig mir dann, bevor du etwas einbaust:
- Ob sich seit Commit `d876e7a` an den in SPEC Abschnitt N genannten Dateien etwas geändert hat, das der Spec widerspricht.
- Was Wakapi als `data.range.start_date` wirklich liefert. Nur das Datum zeigen, keinen Schlüssel.
- Ob jedes Token aus SPEC Abschnitt B existiert und passt.
- Welche bestehenden Tests sich ändern müssen und warum.
- Deinen Plan für die Migration des Globals `company`.

Kläre mit mir die offenen Punkte aus SPEC Abschnitt L. Was ich nicht entscheide, bleibt `TODO(spenden):`.

## Schritt 2: Umsetzung mit /goal

```text
/goal /spenden ist nach docs/design/unterstuetzen-v1/SPEC.md umgesetzt. Erfüllt ist das Ziel erst, wenn im Chat steht:
1. Jeder der 20 Punkte aus SPEC Abschnitt M einzeln als erledigt, jeweils mit Datei und Zeilennummer oder Testname als Beleg.
2. Die letzte Ausgabe von pnpm typechecking, pnpm test:unit, pnpm format:check, lint:js:check und lint:style:check (website) und lint:check (payload), jeweils mit Exit 0, dazu spenden.spec.ts und global-footer.spec.ts grün.
3. Eine Liste aller TODO(spenden):-Marker mit Datei und Zeile, mindestens einer für jeden Punkt aus SPEC Abschnitt L, den ich in Schritt 1 nicht entschieden habe.
4. Die Ausgabe von git diff --stat, in der nur die in SPEC Abschnitt N genannten Dateien, neue Komponenten der Seite samt Styles und Tests, die Migration mit den erzeugten Payload-Typen, stylelint.legacy-files.mjs, payload/CLAUDE.md und docs/design/unterstuetzen-v1 vorkommen.
5. Ein grep über website/src ohne Tests, der zeigt, dass keine Krypto-Adresse im Code steht.
6. Ein grep über die geänderten Seitentexte, der zeigt, dass kein "wir", "uns", "unser", "wa", "werbefrei", "Keene Werbung" oder "Keene Tracker" und keine Emojis vorkommen.
Oder stoppe nach 25 Durchgängen und liste auf, welche Punkte offen sind und warum.
```

## Regeln
- Texte wörtlich aus der SPEC. Beispielzahlen und Platzhalter kommen nicht auf die Seite.
- Krypto-Adressen nie abtippen und nie aus Mockup oder Bildern übernehmen. Einzige Quelle ist das Global `company`.
- Nichts in der Produktion ändern: Der Payload-MCP zeigt standardmäßig auf die Produktion. Kosten und Bilder trage ich selbst im Admin ein.
- Keine Zugangsdaten und keine personenbezogenen Daten in Code, Tests oder Chat.
- Jede sichtbare Änderung hell und dunkel, bei 390 und 1280px prüfen.
