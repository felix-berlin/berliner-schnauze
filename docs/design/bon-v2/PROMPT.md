# Auftrag für Claude Code: Berliner oder nich? v2

Setze in berliner-schnauze.wtf (Repo `felix-berlin/berliner-schnauze`, Astro + Vue + Payload) das Spiel, das Ergebnis, die Rangliste und das geteilte Ergebnis nach `SPEC.md` neu um. Leg `SPEC.md`, `PROMPT.md` und `assets/` nach `docs/design/bon-v2/`.

Am besten **nach** `anki-v1`, weil sich beide die Karte und zwei Tokens teilen.

## Schritt 1: Bestandsaufnahme (ohne /goal)

Lies `SPEC.md` ganz, dann `assets/` als Sichtvergleich. Für exakte CSS-Werte `design/BonV1.dc.html`. Lies außerdem `docs/claude/website-bon.md`, `docs/design/bon/SPEC.md` (§2, §10, §13), `website/CLAUDE.md` und die Regeln für BON, Styles und Tests in `.claude/rules/`.

Zeig mir dann, bevor du etwas einbaust:
- Was sich an den Dateien aus SPEC Abschnitt O seit Commit `f6189c5` geändert hat, und ob `anki-v1` und `einstellungen-v1` schon umgesetzt sind.
- Ob drei Aussagen stimmen, mit Datei und Zeile: `finish` lehnt selbst beendete Runden ab, sie zählen trotzdem als Rekord, und `/share` schreibt den Spielernamen in die Matomo-Angaben.
- Wie du den Start auf dem Server renderst, ohne dass Spiel und Übergänge brechen.
- Wie du die Probekarte mit `BonTeaser.vue` teilst.
- Einen Schnitt in zwei oder drei Pull Requests.

Kläre mit mir die offenen Punkte aus SPEC Abschnitt M und halte die Antworten in `docs/design/bon-v2/DECISIONS.md` fest. Was ich nicht entscheide, bleibt `TODO(bon):`.

## Schritt 2: Umsetzung mit /goal

```text
/goal Spiel, Ergebnis, Rangliste und geteiltes Ergebnis sind nach docs/design/bon-v2/SPEC.md und DECISIONS.md umgesetzt. Erfüllt ist das Ziel erst, wenn im Chat steht:
1. Jeder der 20 Punkte aus SPEC Abschnitt N einzeln als erledigt, jeweils mit Datei und Zeilennummer oder Testname als Beleg.
2. Die letzte Ausgabe von pnpm typechecking, pnpm test:unit, pnpm format:check, lint:js:check und lint:style:check (website), jeweils mit Exit 0, dazu bon-game.spec.ts und bon-share.spec.ts grün.
3. Ein git diff --stat, das zeigt, dass pages/api/bon, services/bon*, payload/src/lib/bonRules.ts und der Namensfilter unverändert sind.
4. Die HTML-Antwort von /games/berliner-oder-nicht ohne JavaScript, in der H1, "So jeht’s" und "Echt oder ausgedacht?" stehen.
5. Ein grep, der zeigt, dass "oder nicht?" in Seitentexten nicht mehr vorkommt und kein Spielername in trackEvent, data-content-piece oder console landet.
6. Eine Liste aller TODO(bon):-Marker mit Datei und Zeile, mindestens einer für jeden Punkt aus SPEC Abschnitt M, den ich in Schritt 1 nicht entschieden habe.
7. Ein grep über die Seitentexte, der zeigt, dass kein "wir", "uns", "unser", "wa" als Fürwort, kein großes "Du/Dein/Dir/Dich" mitten im Satz, kein "᛫", kein Gedankenstrich und keine Emojis vorkommen.
Oder stoppe nach 25 Durchgängen und liste auf, welche Punkte offen sind und warum.
```

## Regeln
- Texte wörtlich aus der SPEC. Zahlen und Namen aus dem Entwurf nicht übernehmen.
- Endpunkte, Wertung, Speicherschlüssel, Cookies und Matomo-Ereignisse nicht umbenennen.
- Nur gegen die lokale Datenbank spielen, nie gegen die Produktion: Jede Runde landet in der echten Rangliste.
- Keine echten Spielernamen und keine Spielercodes in Code, Tests, Screenshots oder Chat.
- Jede sichtbare Änderung hell und dunkel, bei 390 und 1280px prüfen.
