# Auftrag für Claude Code: Anki Danke v1

Setze in berliner-schnauze.wtf (Repo `felix-berlin/berliner-schnauze`, Astro + Vue + Payload) die Seite `/anki/danke` nach `SPEC.md` neu um. Leg `SPEC.md` und `PROMPT.md` nach `docs/design/anki-danke-v1/`.

Am besten **nach** `anki-v1` oder im selben Branch, weil sich beide Seiten Tokens und Bausteine teilen.

## Schritt 1: Bestandsaufnahme (ohne /goal)

Lies `SPEC.md` ganz, dann `assets/` als Sichtvergleich. Für exakte CSS-Werte `design/AnkiDankeV1.dc.html`. Lies außerdem `docs/design/anki-v1/SPEC.md` und `DECISIONS.md` (falls vorhanden), `website/CLAUDE.md` und `.claude/rules/website-styles.md`, `website-testing.md`.

Zeig mir dann, bevor du etwas einbaust:
- Ob `anki-v1` schon umgesetzt ist und welche Teile du von dort übernimmst.
- Ob sich an `danke.astro` oder der Kaufzählung seit Commit `0011f01` etwas geändert hat.
- Wie du die Kaufzählung testest, ohne sie umzubauen.

Kläre mit mir die offenen Punkte aus SPEC Abschnitt K und halte die Antworten in `docs/design/anki-danke-v1/DECISIONS.md` fest. Was ich nicht entscheide, bleibt `TODO(danke):`.

## Schritt 2: Umsetzung mit /goal

```text
/goal /anki/danke ist nach docs/design/anki-danke-v1/SPEC.md und DECISIONS.md umgesetzt. Erfüllt ist das Ziel erst, wenn im Chat steht:
1. Jeder der 14 Punkte aus SPEC Abschnitt L einzeln als erledigt, jeweils mit Datei und Zeilennummer oder Testname als Beleg.
2. Die letzte Ausgabe von pnpm typechecking, pnpm test:unit, pnpm format:check, lint:js:check und lint:style:check (website), jeweils mit Exit 0, dazu die E2E-Specs für /anki/danke und settings.spec.ts grün.
3. Ein git diff von danke.astro, der zeigt, dass das Skript der Kaufzählung unverändert ist.
4. Eine Liste aller TODO(danke):-Marker mit Datei und Zeile, mindestens einer für jeden Punkt aus SPEC Abschnitt K, den ich in Schritt 1 nicht entschieden habe.
5. Die Ausgabe von git diff --stat, in der nur die in SPEC Abschnitt M oder in DECISIONS.md genannten Dateien, neue Tests und docs/design/anki-danke-v1 vorkommen.
6. Ein grep über die Seitentexte, der zeigt, dass kein "wir", "uns", "unser", kein großes "Du/Dein/Dir/Dich" mitten im Satz, kein "᛫", kein Gedankenstrich und keine Emojis vorkommen.
Oder stoppe nach 15 Durchgängen und liste auf, welche Punkte offen sind und warum.
```

## Regeln
- Texte wörtlich aus der SPEC. Keine Angaben erfinden.
- Klasse `c-anki-thanks`, `data-price` und das Ereignis `Purchase Full` nicht umbenennen.
- Beim Testen keine echten Käufe zählen: nur lokal, nie mit der Matomo-ID der Produktion.
- Keine Zugangsdaten und keine personenbezogenen Daten in Code, Tests oder Chat. Das gilt auch für echte `checkout_id`-Werte.
- Jede sichtbare Änderung hell und dunkel, bei 390 und 1280px prüfen.
