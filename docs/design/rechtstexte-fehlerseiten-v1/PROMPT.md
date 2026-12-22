# Auftrag für Claude Code: Rechtstexte v1 und Fehlerseiten v1

Setze in berliner-schnauze.wtf (Repo `felix-berlin/berliner-schnauze`) die Rechtstexte, die 404-Seiten und die Störungsseite nach `SPEC.md` um. Leg `SPEC.md` und `PROMPT.md` nach `docs/design/rechtstexte-fehlerseiten-v1/`.

## Schritt 1: Bestandsaufnahme (ohne /goal)

Lies zuerst `SPEC.md` ganz, dann `assets/` als Sichtvergleich. Für exakte CSS-Werte `design/*.dc.html`. Lies außerdem `website/CLAUDE.md`, `.claude/rules/website-styles.md`, die Regeln zu Suche und Tests und `docs/design/kalle/SPEC.md` Abschnitt 5 und 8.

Zeig mir dann, bevor du etwas einbaust:
- Ob sich seit Commit `d876e7a` an den in SPEC Abschnitt O genannten Dateien etwas geändert hat, das der Spec widerspricht.
- Wie du die 503-Seite ohne Datenbank und ohne `Layout.astro` auslieferst, samt Schrift und Kalle als festem SVG, und was der Service Worker und der ClientRouter mit einer 503 als HTML machen.
- Wie teuer die Wortvorschläge auf der 404 sind und ob ein Ratenlimit nötig ist, weil Bots viele falsche Adressen aufrufen.
- Über welchen Weg das Bild vom Hofbriefkasten ins Impressum kommt (lokale Datei oder Payload-Medien).
- Ob jedes Token aus SPEC Abschnitt B existiert und passt.
- Welche bestehenden Tests sich ändern müssen und warum.

Kläre mit mir die offenen Punkte aus SPEC Abschnitt M. Was ich nicht entscheide, bleibt `TODO(rechtstexte):` oder `TODO(fehlerseiten):`.

## Schritt 2: Umsetzung mit /goal

```text
/goal Rechtstexte, 404 und Störung sind nach docs/design/rechtstexte-fehlerseiten-v1/SPEC.md umgesetzt. Erfüllt ist das Ziel erst, wenn im Chat steht:
1. Jeder der 20 Punkte aus SPEC Abschnitt N einzeln als erledigt, jeweils mit Datei und Zeilennummer oder Testname als Beleg.
2. Die letzte Ausgabe von pnpm typechecking, pnpm test:unit, pnpm format:check, lint:js:check und lint:style:check (website), jeweils mit Exit 0, dazu global-404.spec.ts, global-footer.spec.ts und on-demand.spec.ts grün.
3. Die Ausgabe eines Tests, der den Text von /datenschutz und /impressum mit dem Payload-Inhalt vergleicht und keinen fehlenden Satz findet.
4. Die Ausgabe von curl -i auf eine Seite und auf eine /api/-Adresse bei gestoppter Datenbank: beide 503, einmal HTML, einmal Text.
5. Eine Liste aller TODO(rechtstexte):- und TODO(fehlerseiten):-Marker, mindestens einer für jeden Punkt aus SPEC Abschnitt M, den ich nicht entschieden habe.
6. Die Ausgabe von git diff --stat, in der nur die in SPEC Abschnitt O genannten Dateien, neue Komponenten samt Styles und Tests, Schrift- und Bilddateien, stylelint.legacy-files.mjs und docs/design/rechtstexte-fehlerseiten-v1 vorkommen.
Oder stoppe nach 25 Durchgängen und liste auf, welche Punkte offen sind und warum.
```

## Regeln
- Keinen Rechtstext ändern, kürzen oder umformulieren, auch nicht als Entwurf in Payload. SPEC Abschnitt L mache ich selbst.
- Texte der Fehlerseiten wörtlich aus der SPEC. Platzhalter aus dem Mockup kommen nicht auf die Seite.
- Adressen aus der URL immer als Text ausgeben, nie als HTML.
- Nur die lokale Datenbank anhalten, nie etwas in der Produktion. Der Payload-MCP zeigt standardmäßig auf die Produktion.
- Keine Zugangsdaten und keine personenbezogenen Daten in Code, Tests oder Chat.
- Jede sichtbare Änderung hell und dunkel, bei 390 und 1280px prüfen.
