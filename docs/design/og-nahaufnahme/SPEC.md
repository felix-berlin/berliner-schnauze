# Vorschaubilder „Nahaufnahme“: SPEC

Gilt für alle Open-Graph-Bilder von berliner-schnauze.wtf: Wort, Changelog, Standard.
Gerendert mit Takumi (`@takumi-rs/core` 2.24.2). `referenz/card.mjs` setzt diese Regeln genau so um. Bei Widerspruch gilt diese Datei.

## 1. Fläche und Farben

| Was | Wert |
| --- | --- |
| Bild | 1200 × 630 px, PNG (die Beispiele sind 221 bis 252 KB groß) |
| Hintergrund | Pfirsich `#fad0b0`, einfarbig |
| Wort, Titel, Beispiel, Domain | Dunkeltinte `#1e2429` (Kontrast 11,0:1) |
| Bedeutung, Artikel, Zeile unter dem Titel | Dunkelorange `#b23b27` (Kontrast 4,15:1) |

Dunkelorange liegt unter 4,5:1 und ist deshalb nur als große Schrift erlaubt: immer Berlin Bold, nie unter 44 px.

## 2. Aufbau

Alle Positionen gelten ab der linken oberen Ecke.

| Element | left | top | Breite | Höhe |
| --- | --- | --- | --- | --- |
| Bär (`bear.png`) | 600 | 72 | 1440 | 827 |
| Textblock | 60 | 36 | 700 | 448 |
| Domain | 60 | 526 | frei | 44 |

- Der Textblock ist eine Flex-Spalte, linksbündig, Inhalt **vertikal zentriert**. Darum fällt keine Lücke auf, wenn etwas fehlt.
- Abstand zwischen Wort, Bedeutung und Beispiel: je 16 px. Ein fehlendes Element nimmt seinen Abstand mit.
- Reihenfolge der Ebenen: Hintergrund, Bär, Text.

### Bär

- Die Datei ist 900 × 517 px und wird im Verhältnis 1,6 vergrößert. Rechts und unten schneidet das Bild ihn an.
- Position und Größe sind auf allen Karten gleich. Nicht spiegeln, einfärben oder neu zeichnen. Die drei Brüllstriche gehören zur Datei.
- Die Nasenspitze liegt bei etwa x = 816. Die Brüllstriche reichen weiter nach links: etwa x = 603 bis 810, y = 420 bis 600.
- Text darf die Striche nicht berühren. Oberhalb von y = 420 endet er spätestens bei x = 760. Die Bedeutung (590 breit) endet bei x = 650 und bleibt neben dem obersten Strich (ab x = 690). Nach Änderungen an Maßen die Überschneidung neu prüfen.

## 3. Schrift

| Element | Schnitt | Zeilenhöhe | Breite | max. Zeilen |
| --- | --- | --- | --- | --- |
| Wort | Berlin Bold | 1,04 | 700 | 3 |
| Titel (Changelog, Standard) | Berlin Bold | 1,04 | 700 | 4 |
| Bedeutung, Zeile unter dem Titel | Berlin Bold | 1,12 | 590 | 4 |
| Beispielsatz | Berlin Regular, 44 px | 1,15 | 520 | 2 |
| Domain | Berlin Bold, 44 px | 1 | frei | 1 |

- Mehrzeiliger Text: `text-wrap: balance`, damit kein einzelnes Wort in der letzten Zeile steht.
- Der Beispielsatz steht in „…“.
- **Artikel**: vor dem Wort, auf derselben Grundlinie, Bold, Dunkelorange. Größe: 42 % der Wortgröße, mindestens 44 px.

## 4. Schriftgröße nach Länge

Gezählt werden alle Zeichen samt Leerzeichen, beim Wort ohne Artikel, bei der Bedeutung der ganze mit Komma verbundene Text.

| Wort: Zeichen | Größe |
| --- | --- |
| 1 bis 7 | 220 |
| 8 bis 9 | 188 |
| 10 bis 12 | 140 |
| 13 bis 15 | 118 |
| 16 bis 20 | 92 |
| 21 bis 28 | 80 |
| ab 29 | 70 |

| Bedeutung: Zeichen | Größe |
| --- | --- |
| 1 bis 17 | 76 |
| 18 bis 30 | 62 |
| ab 31 | 52 |

| Titel: Zeichen | Größe |
| --- | --- |
| 1 bis 12 | 140 |
| 13 bis 20 | 118 |
| 21 bis 32 | 92 |
| 33 bis 48 | 76 |
| ab 49 | 64 |

**Danach messen** (`renderer.measure`). Die Tabelle gibt nur den Startwert, denn „Mammamia“ ist viel breiter als „Schrippe“. Passt der längste nicht trennbare Teil nicht in 700 px oder braucht der Text zu viele Zeilen, gilt die nächstkleinere Stufe:

- Wort: 220, 188, 160, 140, 118, 104, 92, 80, 70, 60
- Titel: 140, 118, 92, 76, 64, 56
- Bedeutung: 76, 62, 52, 48, 44

Der Artikel und das erste Wort zählen beim Messen als ein Teil, damit der Artikel nie allein in einer Zeile steht.
Die Bedeutung ist höchstens 90 % so groß wie das Wort.

## 5. Was wegfällt, wenn der Platz nicht reicht

Der Textblock darf höchstens 448 px hoch sein. In dieser Reihenfolge, bis es passt:

1. Bedeutung stufenweise kleiner, bis 48 px. Das Beispiel bleibt so lange stehen.
2. **Beispielsatz weg.** Auch dann, wenn er mehr als zwei Zeilen braucht. Er wird nie gekürzt. Die Bedeutung beginnt wieder bei ihrer Startgröße.
3. Bedeutung bis 44 px verkleinern.
4. **Bedeutungen von hinten weglassen**, immer ganze Einträge. Nach jedem Schritt beginnt die Größe wieder beim Startwert.
5. Bleibt eine einzige zu lange Bedeutung: 44 px, nach vier Zeilen mit „…“ kürzen. Reicht die Höhe noch nicht, wird das Wort stufenweise kleiner.

Der **Artikel** fällt nur weg, wenn er selbst bei 60 px nicht neben das erste Wort passt.
**Nie wegfallen:** Wort, Domain, Bär. Ein einzelnes Wort, das bei 60 px breiter als 700 px ist, bricht im Wort um.

Fehlt die Bedeutung ganz, steht das Wort allein. Es gibt keinen Ersatztext.

## 6. Changelog

- Titel im Platz des Wortes, darunter „Version 7.8.2“ im Platz der Bedeutung.
- Die Versionszeile hat 62 px, bei Titeln in 64 px oder kleiner 52 px.
- **Titel vorher säubern.** Im CMS steht die Version oft schon im Titel:
  - „Die Suche bremst nicht mehr (Version 7.8.2)“ wird „Die Suche bremst nicht mehr“
  - „Version 6.0.0: Die Suche ist neu“ wird „Die Suche ist neu“
  - gerade Anführungszeichen `"…"` werden „…“

## 7. Standardkarte

| Fassung | Titel | Zeile darunter |
| --- | --- | --- |
| mit Seitentitel | z. B. „Berliner oder nicht“ | Berliner Schnauze |
| ohne Titel | Berliner Schnauze | Wörterbuch für Berlinerisch |

Größen wie beim Changelog-Titel und der Versionszeile.

## 8. Ergebnis für die Testinhalte

| Karte | Wort/Titel | Bedeutung | Weggefallen |
| --- | --- | --- | --- |
| ick | 220 | 76 | nichts |
| Knorke | 220 | 62 | nichts |
| der Atze | 220 | 48 | nichts |
| Mollenfriedhof | 118 | 76 | nichts |
| Schrippe | 188 | 52 | nichts |
| Verplempern, … | 70 | 62 | nichts |
| Version 7.8.2 | 92 | 62 | |
| Berliner oder nicht | 118 | 62 | |
| ohne Titel | 118 | 62 | |

## 9. Technik

- Benutzt werden nur Flexbox, absolute Position, Farbfläche, ein PNG, `line-clamp`, `text-wrap: balance` und `overflow-wrap: break-word`. Keine Filter, Masken, Mischmodi oder Pseudo-Elemente.
- Schriften als `Berlin` mit Gewicht 400 (`Berlin.woff2`) und 700 (`Berlin-Bold.woff2`) registrieren.
- Texte vor dem Einsetzen in HTML maskieren (`&`, `<`, `>`).
- Die Website rendert die Bilder derzeit noch mit `astro-og-canvas` (`website/src/services/ogImage.ts`). Der Umstieg auf Takumi ist nicht Teil dieser Lieferung.
- `bear.png` liegt nicht mehr im aktuellen Stand des Repos. Die Datei in `referenz/assets/` stammt aus der Git-Historie (`public/brown-bear-roar.png`).
