# Auftrag für Claude Code: Header und Hauptmenü v1

Setze in berliner-schnauze.wtf (Repo `felix-berlin/berliner-schnauze`, Astro + Vue + Payload) Header und Hauptmenü nach `SPEC.md` neu um. Leg `SPEC.md`, `PROMPT.md` und `assets/` nach `docs/design/kopf-v1/`.

## Schritt 1: Bestandsaufnahme (ohne /goal)

Lies `SPEC.md` ganz, dann `assets/` als Sichtvergleich. Für exakte CSS-Werte `design/KopfV1.dc.html`, dort nur `logo="schrift"`. Lies außerdem `website/CLAUDE.md` und die Regeln für Styles, Tests, Suche und Wortseite in `.claude/rules/`.

Zeig mir dann, bevor du etwas einbaust:
- Was sich an den Dateien aus SPEC Abschnitt M seit Commit `b697f2d` geändert hat.
- Alle Stellen, die `--site-header-height` lesen, und welche davon den neuen `--site-header-offset` brauchen.
- Wie `theme="nav"` in voller Breite läuft, ohne die anderen `DropdownPopover` zu verändern, und wie der Backdrop unter dem Header beginnt.
- Wo im ersten Bild noch Fraktur steht, ob der Preload also bleiben muss.
- Wie Tab-Leiste und Inhaltsverzeichnis der Wortseite nach SPEC F1 mitrücken und was `WordToc.vue` dafür braucht.
- Einen Schnitt in zwei Pull Requests, zum Beispiel erst Header und Menü, dann das Scrollverhalten mit der Wortseite.

Die Entscheidungen aus SPEC Abschnitt K stehen fest, übernimm sie in `docs/design/kopf-v1/DECISIONS.md`. Kommen bei der Bestandsaufnahme neue Fragen auf, stell sie jetzt und halte die Antworten dort fest. Was ich nicht entscheide, bleibt `TODO(kopf):`.

## Schritt 2: Umsetzung mit /goal

```text
/goal Header und Hauptmenü sind nach docs/design/kopf-v1/SPEC.md und DECISIONS.md umgesetzt. Erfüllt ist das Ziel erst, wenn im Chat steht:
1. Jeder der 20 Punkte aus SPEC Abschnitt L einzeln als erledigt, jeweils mit Datei und Zeilennummer oder Testname als Beleg.
2. Die letzte Ausgabe von pnpm typechecking, pnpm test:unit, pnpm format:check, lint:js:check und lint:style:check (website), jeweils mit Exit 0, dazu global-header.spec.ts, quick-search.spec.ts und index.spec.ts grün.
3. Neue E2E-Fälle für: Escape mit Fokus zurück, Klick daneben, Buchstabe auf /wort, Menü bei 1280 × 480, Header weg und wieder da, dasselbe auf einer Wortseite mit Tab-Leiste und Inhaltsverzeichnis.
4. Ein grep nach --site-header-height und --site-header-offset, mit einem Satz je Stelle, warum sie den einen oder den anderen Wert nimmt.
5. Ein git diff --stat, das zeigt, dass payload/, lib/vorschlag/ und der Dialog der Schnellsuche (QuickSearchPanel.vue) unverändert sind.
6. Eine Liste aller TODO(kopf):-Marker mit Datei und Zeile, oder der Satz, dass es keine gibt.
Oder stoppe nach 25 Durchgängen und liste auf, welche Punkte offen sind und warum.
```

## Regeln
- Die Texte aus SPEC Abschnitt E gehören ins CMS, nicht in den Code. Der Payload-MCP spricht mit der Produktion: nur Entwürfe, und auch die erst nach meinem Ja.
- Kein Logo und kein Zeichen einbauen, auch nicht aus `KopfV1.dc.html`.
- Matomo-Namen, Adressen und Speicherschlüssel nicht umbenennen.
- Jede sichtbare Änderung hell und dunkel, bei 390, 834 und 1280px prüfen.
