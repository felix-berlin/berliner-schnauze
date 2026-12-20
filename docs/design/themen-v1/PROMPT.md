# Auftrag für Claude Code: Themen v1

Setze in berliner-schnauze.wtf (Repo `felix-berlin/berliner-schnauze`, Astro + Vue + Payload) die Themenseite `/themen/<slug>` und die Übersicht `/themen` nach `SPEC.md` um.

## Schritt 1: Bestandsaufnahme (ohne /goal)

Lies zuerst `SPEC.md` ganz, dann `assets/` als Sichtvergleich. Bei Bedarf `design/ThemaV1.dc.html` für exakte CSS-Werte.

Zeig mir dann, bevor du etwas einbaust:
- Wo werden Themenseite und Übersicht heute gerendert? Wie kommen die Wörter eines Themas in die Seite (Build-Zeit, API)?
- Felder der Sammlung `themen` und wie `words.themen` aufgebaut ist.
- Gibt es Aufrufzahlen pro Wort (für „Zum Einstieg“)?
- Wie wird der Buchtipp-Block auf der Wortseite heute aus dem Global `affiliate` gebaut? Kann ich ihn wiederverwenden?
- Gibt es schon Schema-Ausgabe (JSON-LD) und Canonical-Logik, an die ich anschließen kann?
- Wie heißen im Repo die Befehle für Build, Lint und Tests?

Kläre mit mir die offenen Punkte aus SPEC Abschnitt H. Was ich nicht entscheide, bleibt `TODO(themen):`.

## Schritt 2: Umsetzung mit /goal

Ersetze die drei Befehle in Klammern durch die aus Schritt 1 und starte im Auto-Modus:

```text
/goal Themenseite (/themen/<slug>) und Übersicht (/themen) sind nach handoff/themen-v1/SPEC.md umgesetzt. Erfüllt ist das Ziel erst, wenn im Chat steht:
1. Jeder der 18 Punkte aus SPEC Abschnitt I einzeln als erledigt, jeweils mit Datei und Zeilennummer als Beleg.
2. Die letzte Ausgabe von (BUILD), (LINT) und (TEST), jeweils mit Exit 0.
3. Eine Liste aller gesetzten TODO(themen):-Marker mit Datei und Zeile, mindestens einer für jeden offenen Punkt aus SPEC Abschnitt H, den ich in Schritt 1 nicht entschieden habe.
4. Die Ausgabe von git diff --stat, in der nur Dateien für Themen, Affiliate-Baustein, Schema/Canonical und deren Tests vorkommen, kein Header, kein Footer, keine Wortseite.
5. Ein grep über die geänderten Dateien, der zeigt, dass kein "wir", "uns", "unser" oder "wa" im Seitentext und keine Emojis vorkommen.
6. Die Ausgabe eines Builds, aus der hervorgeht, dass die Seite /themen/schimpfwoerter-beleidigungen alle 548 Wörter im HTML enthält (z. B. grep -c auf die gebaute Datei).
Oder stoppe nach 25 Durchgängen und liste auf, welche Punkte offen sind und warum.
```

## Regeln
- Texte wörtlich aus der SPEC. Nie „wir/uns/unser/wa“, keine Emojis.
- Pillenform nur für die Filter-Pillen. Karten und Knöpfe Radius 4, Etiketten Radius 3. Touch-Ziele mindestens 44px, auch jeder Listeneintrag.
- Keine Anzeigen außerhalb des Blocks „Zum Weiterlesen“.
- Wort- und Themen-Inhalte im CMS nicht ändern, nur die Darstellung.
