# Handoff Spec: Magazin v1 (Übersicht und Artikel)

Stand 15. Dezember 2026. Canvas „Berliner Schnauze · aktuell“, Seite „Magazin v1 · Übersicht und Artikel“, Variante **v1** (die linke Hälfte). Variante v2 rechts daneben ist nur ein Vergleich und wird nicht umgesetzt.

Ersetzt das heutige Layout von `/magazin` und `/magazin/<slug>`. Header und Footer bleiben wie in Header und Footer v21.

## Inhalt
- A. Regeln
- B. Tokens
- C. Bildplatte
- D. Übersicht `/magazin`
- E. Artikel `/magazin/<slug>`
- F. Links im Artikel
- G. Barrierefreiheit
- H. Daten
- I. Offene Punkte
- J. Abnahme-Checkliste
- K. Dateien

---

## A. Regeln

- Keine Emojis. Ich-Form, nie „wir/uns/unser/wa“.
- Pillen-Radius nur für Filter, Umschalter und Zähler. Hier gibt es keine Pillen: Etiketten haben Radius 3, Flächen und Knöpfe Radius 4.
- Touch-Ziele mindestens 44 × 44 px.
- Breakpoints: unter 808 mobil, ab 808 Desktop-Layout. Tablet nutzt das Desktop-Layout, schmalere Spalten siehe E.
- Texte im Abschnitt „Texte“ wörtlich übernehmen. Die Beiträge im Entwurf (Bulette, Litfaßsäule, Icke, jwd) sind Platzhalter, nicht übernehmen.
- Bedienelemente in Hochdeutsch („Weiterlesen“, „Link kopieren“), die redaktionelle Stimme darf berlinern.

## B. Tokens

| Token | Hell | Dunkel | Verwendung |
|---|---|---|---|
| `--page` | #efe6db | #1b2127 | Hintergrund mit Punktraster wie Wortseite |
| `--card` | #fff | #2e363f | Kasten „Wörter aus diesem Beitrag“, Wortvorschau, Hinweiskästen |
| `--t3` | #4a545e | #a8b2bc | Meta, Bildunterschriften, Randspalte |
| `--line` | `--rule-card` | `--rule-card` | Trennlinien |
| `--plate` (neu) | #fcf7ef | #fcf7ef | Bildplatte, in beiden Themes gleich |
| `--plate-border` (neu) | `color-mix(in srgb, var(--color-ink-strong) 14%, transparent)` | dto. | Rand der Bildplatte |
| `--plate-word` (neu) | #c4502e | #c4502e | Schlüsselwort auf der Ersatzplatte |
| `--orange-500` | DS | DS | Wortlink-Unterstreichung, Listenpunkte, aktiver Inhaltseintrag |

Schriften: `--font-body` (Berlin) für Text und Titel. Fira Sans Extra Condensed 800 für Seitentitel und Strukturköpfe. Die Frakturschrift (`--font-display`) wird im Magazin nicht verwendet, nur im Logo.

## C. Bildplatte

Gilt für Aufmacher, Listen, Titelbild und Bilder im Text.

- `aspect-ratio: 1731 / 908` (etwa 1,9:1), `object-fit: cover`.
- Hintergrund `--plate`, Radius 4, Rand 1px `--plate-border`, `overflow: hidden`.
- **Auch im Dunkelmodus creme.** Die Illustrationen haben einen cremefarbenen Hintergrund und sollen wie Drucke auf Papier wirken. Nicht abdunkeln, kein `mix-blend-mode`.
- **Ersatzplatte ohne Bild:** gleiche Platte, mittig ein Schlüsselwort des Beitrags.
  - Schrift `--font-body`, Gewicht 800, `letter-spacing: -.5px`, Farbe `--plate-word`.
  - Größe 2,75rem, in mobilen Listen 1,5rem.
  - Es gibt keinen Zusatztext wie „ohne Bild“.
- In Listen ist die Platte ein Link mit `tabindex="-1"` und `aria-hidden="true"`. Der Titel ist der einzige fokussierbare Link pro Eintrag.

---

## D. Übersicht `/magazin`

### Layout
- Container: max. 1144px, Padding 28px 24px 88px. Mobil: 16px 16px 56px.
- Brotkrumen: „Start › Magazin“, 0,875rem, `--t3`, darunter 28px Abstand.
- Seitentitel `<h1>`: „MAGAZIN“, Fira 800, Großbuchstaben, 5rem, `line-height` .95. Mobil 3rem.
- Einleitung, max. 34em, 1,125rem: „Jeschichte, Herkunft und Kuriositäten der Berliner Schnauze, von Redewendungen bis Berolinismen.“

### Aufmacher (neuester Beitrag)
- Grid `7fr | 5fr`, Abstand 40px, vertikal mittig. Abstand oben 48px, unten 72px. Mobil: eine Spalte, 18px Abstand, oben 32px, unten 48px.
- Links die Bildplatte (Titelbild oder Ersatzplatte), rechts:
  - `<h2>`-Titel als Link: 2,25rem, Gewicht 700, `line-height` 1,15, `--font-body`. Mobil 1,625rem. Ohne Unterstreichung, beim Hover unterstrichen.
  - Vorspann: 1,125rem.
  - Meta: „15. Juli 2026, 7 Minuten“. 0,875rem, `--t3`, `<time datetime>`.
  - **Wörter im Beitrag:**
    - Trennlinie oben, dann das Label „Wörter im Beitrag“ (0,875rem, 600, `--t3`).
    - Darunter die ersten 4 Wörter als Wortlinks (siehe F), danach „und **n weitere**“. „n weitere“ ist ein Link auf `/magazin/<slug>#woerter`.
- Keine Rubrik über dem Titel.

### Ältere Beiträge
- Sektion als Grid `200px | 1fr`, Abstand 40px. Links der Kopf „ÄLTERE BEITRÄGE“ (Fira 800, Großbuchstaben, 1,625rem). Mobil steht der Kopf darüber, 1,375rem.
- Liste `<ul>`, je Eintrag ein Grid `220px | 1fr`, Abstand 28px, Padding 22px oben und unten, Trennlinie oben (nicht beim ersten).
  - Platte (C).
  - Titel `<h3>` als Link: 1,375rem, 700.
  - Vorspann: 1rem, höchstens 2 Zeilen (`line-clamp: 2`).
  - Meta: „2. Juli 2026, 5 Minuten“.
- Mobil: Grid `104px | 1fr`, Abstand 14px. Titel 1,0625rem. Vorspann ausgeblendet. Meta 0,8125rem.
- Ausgelegt für bis zu etwa 15 Beiträge. Keine Filter, kein Blättern. Darüber: siehe I.

### Zustände

| Zustand | Darstellung |
|---|---|
| Mehrere Beiträge | Aufmacher und Liste wie oben. |
| Ein Beitrag | Aufmacher, dann Kasten (`--card`, Radius 4, Padding 18px 20px): „**Bald jibt’s mehr.** Neue Beiträge erscheinen hier, sobald sie jeprüft sind.“ Darunter Links „Zum Wort-Index“ und „Zufälliges Wort“ (600, mindestens 44px hoch). |
| Keine Beiträge | Kasten mit 40px Abstand oben: „**Noch nix im Magazin.** Der erste Beitrag is in Arbeit. Bis dahin steckt jenug Jeschichte im Wörterbuch.“ Links wie oben. |

---

## E. Artikel `/magazin/<slug>`

### Layout Desktop
```
| Inhalt 200 | 40 | Text 640 | 40 | Randspalte 220 |
```
- `<article>` als Grid `200px | minmax(0,640px) | 220px`, Abstand 40px.
- Kopf, Titelbild und Ende überspannen Text und Randspalte (Spalten 2 bis 3).
- **Inhaltsverzeichnis** (`<nav aria-label="Inhalt">`):
  - Spalte 1, `position: sticky; top: 24px`.
  - Kopf „INHALT“: Fira 800, 1rem, Großbuchstaben.
  - Liste mit 2px linker Linie `--line`. Einträge 0,875rem, `--t3`, Padding 7px 0 7px 14px.
  - Aktiver Eintrag: linke Linie `--orange-500`, Text `--color-ink-strong`, 600, `aria-current="location"`.
  - Der aktive Eintrag folgt beim Scrollen dem Abschnitt im Blick (IntersectionObserver).
- Tablet (808 bis 999): Inhaltsverzeichnis wie mobil, Randspalte bleibt.

### Layout mobil
- Eine Spalte.
- Das Inhaltsverzeichnis wird zu einem `<details>` direkt nach dem Titelbild.
  - `summary`: „INHALT“ links, „6 Abschnitte“ rechts, mindestens 48px hoch, Trennlinien oben und unten.
  - Aufgeklappt: dieselbe Liste wie auf dem Desktop.
- Keine Randspalte: Quellen nur über die Fußnotenzahl und die Liste am Ende.

### Kopf
- Brotkrumen: „Start › Magazin › <Kurztitel>“.
- `<h1>`: 3,25rem, 700, `line-height` 1,08, max. 19em, `--font-body`. Mobil 2,125rem.
- Vorspann: 1,25rem (mobil 1,125rem), `--color-ink-strong`, max. 34em.
- Meta: „15. Juli 2026, 7 Minuten, 13 Quellen“.
- Anzeige-Hinweis (nur wenn der Beitrag Affiliate-Links enthält), siehe F.
- Titelbild: `<figure>`, Platte (C), Bildunterschrift 0,8125rem `--t3`, zum Beispiel „Altberliner Budike mit Gaslaterne. Illustration: Berliner Schnauze“. 36px Abstand nach unten.

### Fließtext
- Absätze: 1,125rem, `line-height` 1,7, Abstand 1,1em.
- `<h2>`: Fira 800, 1,75rem (mobil 1,5rem), **normale Schreibung**, `line-height` 1,1, Abstand 1,6em oben und 0,55em unten. Jede `<h2>` bekommt eine `id` für das Inhaltsverzeichnis.
- Listen: Listenpunkt in `--orange-500`.
- **Bilder im Text:** `<figure>` über Text und Randspalte, Abstand oben 0,6em, unten 1,6em, mit Bildunterschrift.

### Randspalte (Desktop)
- Jede Fußnote erscheint als Randnotiz auf Höhe des Absatzes, in dem sie steht. Mehrere Fußnoten eines Absatzes stehen untereinander in einer Notiz.
- Inhalt:
  - Nummer: Fira 800, 0,9375rem, `--color-ink-strong`.
  - Quellenname als Link: 0,8125rem, `--t3`, `line-height` 1,45.
- Ist die Quelle ein Affiliate-Link, folgt das Etikett „Anzeige“ (F).

### Ende des Artikels
1. **Wörter aus diesem Beitrag** (`id="woerter"`):
   - Kasten `--card`, Radius 4, Padding 22px 24px (mobil 18px 16px).
   - Kopf „WÖRTER AUS DIESEM BEITRAG“ (Fira 800, 1,375rem). Darunter „n Wörter, alle mit eigenem Eintrag im Wörterbuch.“ (0,9375rem, `--t3`).
   - Grid mit 3 Spalten, mobil 2. Je Eintrag: Wortlink und darunter die erste Übersetzung (0,8125rem, `--t3`, einzeilig gekürzt).
   - 9 Einträge sichtbar, dann der Textknopf „Alle n Wörter zeigen“ (`aria-expanded`).
2. **Quellen:** Kopf „QUELLEN“, nummerierte Liste `<ol>`, jeder Eintrag mit `id="q<n>"` als Ziel der Fußnoten. 3 sichtbar, dann „Alle n Quellen zeigen“. Zahlen in Fira 800.
3. **Aktionen:** Zeile mit Trennlinien oben und unten.
   - Links: „Zurück zum Magazin“ mit Pfeil-Icon.
   - Rechts: „Link kopieren“ mit Link-Icon. Danach erscheint der Toast „Link kopiert“ im Stil von Toasts v1.
4. **Weiterlesen:** Sektion wie „Ältere Beiträge“, Kopf „WEITERLESEN“, 2 Beiträge, ohne Vorspann. Andere Beiträge, die neuesten zuerst.

---

## F. Links im Artikel

| Art | Aussehen | Technik |
|---|---|---|
| Normaler Link | Unterstreichung 1px `--line`, Offset 4px; beim Hover in Textfarbe | – |
| Wortlink (Eintrag im Wörterbuch) | Gewicht 600, Unterstreichung 2px `--orange-500` | Link auf die Wortseite |
| Affiliate-Link | gestrichelte Unterstreichung in `--t3`, Symbol „extern“ (12px) dahinter, dann Etikett „Anzeige“ | `rel="sponsored nofollow"`, `target="_blank"`, `aria-describedby="anzeige"` |
| Fußnote | hochgestellte Zahl, fett, ohne Unterstreichung | Trefferfläche 44 × 44 px über `::after`; `href="#q<n>"`, `aria-label="Quelle n"` |

### Etikett „Anzeige“
- Rahmen 1px in Textfarbe, Radius 3, Padding 0 5px.
- Fira 600, 0,75rem, `--t3`, Abstand links 5px, `white-space: nowrap`.

### Anzeige-Hinweis im Kopf
- Kasten mit 1px `--line`, Radius 4, Padding 10px 12px, 0,8125rem, `--t3`, `id="anzeige"`.
- Vorne das Etikett „Anzeige“, dann der Text: „Links mit diesem Hinweis sind Affiliate-Links. Kaufst du darüber, bekomme ich eine kleine Provision. Für dich bleibt der Preis gleich. Als Amazon-Partner verdiene ich an qualifizierten Verkäufen.“

### Wortvorschau (nur Desktop)
- Öffnet bei Hover (Verzögerung 300ms) oder Fokus auf einem Wortlink. Schließt bei Esc, beim Verlassen und beim Klick daneben.
- Nicht-modales Popover:
  - `role="dialog"`, `aria-label="Kurzinfo zu <Wort>"`.
  - Am Link: `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`.
- Aussehen:
  - 280px breit, Padding 14px 14px 12px 16px, `--card`, Radius 4, Schatten `0 8px 28px rgb(0 0 0 / 22%)`.
  - Position unter dem Wort, links −12px, Abstand 10px.
- Inhalt:
  - Wort (1,25rem, 700).
  - Wortart (0,8125rem, `--t3`).
  - Erste Übersetzung.
  - Rechts ein runder Play-Knopf, 44px, `aria-label="<Wort> anhören"`. Nur wenn es Audio gibt.
  - Unten der Link „Zur Wortseite“.
- Mit Tab gelangt man vom Wortlink in die Vorschau.
- **Mobil keine Vorschau:** Ein Tipp auf den Wortlink führt direkt zur Wortseite.
- Daten werden erst beim Öffnen geladen. Fehlt etwas, zeigt die Vorschau nur das Wort und „Zur Wortseite“.

---

## G. Barrierefreiheit

- Fokus-Rahmen überall: `outline: 2px solid var(--orange-500); outline-offset: 3px`.
- Brotkrumen als `<ol aria-label="Brotkrumen">`, der letzte Eintrag mit `aria-current="page"`.
- Titelbild und Bilder im Text haben einen sinnvollen Alt-Text. Platten in Listen sind leer und aus dem Fokus genommen (C).
- Jede Liste hat einen Kopf. Jede Sektion ist `aria-labelledby` mit ihrem Kopf verbunden.
- Bei `prefers-reduced-motion` gibt es keine Übergänge. Die Wortvorschau erscheint dann ohne Einblendung.

## H. Daten (Payload, Sammlung `posts`)

| Feld | Nutzung | Hinweis |
|---|---|---|
| `title`, `slug`, `publishedAt` | Titel, URL, Datum | vorhanden |
| Vorspann | Aufmacher, Liste, Artikelkopf | prüfen, ob es das Feld gibt |
| Lesezeit | Meta | aus der Wortzahl berechnen (200 Wörter pro Minute, aufgerundet) |
| `heroImage` mit Alt-Text und Bildunterschrift | Bildplatte, `og:image` | optional |
| Schlüsselwort | Ersatzplatte | neu, optional. Fallback: erstes Wort aus „Wörter im Beitrag“ |
| Wörter im Beitrag | Aufmacher, Kasten am Ende | Relation auf `words`, siehe I |
| Fußnoten und Quellen | Randspalte, Quellenliste | siehe I |
| Affiliate-Markierung pro Link | Etikett, `rel` | siehe I |

## I. Offene Punkte (nicht selbst entscheiden: fragen oder `TODO(magazin):` setzen)

1. **Wörter im Beitrag:** von Hand pflegen (Relation auf `words`) oder automatisch aus den Wortlinks im Text sammeln?
2. **Fußnoten:** Wie werden Fußnoten im Rich Text gespeichert, damit Randnotiz und Liste daraus entstehen?
3. **Affiliate-Links:** eigenes Link-Feld oder Eigenschaft am Link im Rich Text? Der Hinweis im Kopf erscheint nur, wenn mindestens ein solcher Link vorkommt.
4. **Mehr als etwa 15 Beiträge:** Wann kommen Blättern oder Themenfilter? Bis dahin bewusst ohne.
5. **Toast „Link kopiert“:** Gibt es Toasts v1 schon im Code, oder kommt er mit dieser Umsetzung?
6. **Großbuchstaben bei Strukturköpfen:** v1 behält sie. Im Review gab es den Vorschlag, sie im Magazin auf den Seitentitel zu beschränken (Variante v2). Nicht umsetzen, nur zur Kenntnis.

## J. Abnahme-Checkliste

Jeder Punkt gilt erst als erledigt, wenn er im Chat mit Datei und Zeile belegt ist.

**Übersicht**
1. Seitentitel, Einleitung und Brotkrumen wie in D.
2. Aufmacher zeigt den neuesten Beitrag mit Platte, Titel, Vorspann, Meta ohne Mittelpunkte und „Wörter im Beitrag“ mit dem Link „n weitere“ auf `#woerter`.
3. Die Liste „Ältere Beiträge“ hat Grid und Abstände wie in D. Mobil ist der Vorspann ausgeblendet.
4. Zustände „ein Beitrag“ und „keine Beiträge“ mit den Texten aus D.
5. Es gibt keine Rubrik über den Titeln.

**Bildplatte**

6. Platte mit `--plate`, Radius 4, Rand `--plate-border`, Seitenverhältnis 1731/908, auch im Dunkelmodus creme.
7. Ersatzplatte mit Schlüsselwort in `--font-body` 800, Farbe `--plate-word`, ohne Zusatztext.

**Artikel**

8. Desktop-Grid `200 | 640 | 220`. Das Inhaltsverzeichnis ist sticky, und der aktive Abschnitt trägt `aria-current="location"`.
9. Mobil: `<details>` mit „Inhalt“ und „n Abschnitte“, keine Randspalte.
10. `<h2>` in Fira 800, normale Schreibung, mit `id`.
11. Randnotizen auf Höhe ihres Absatzes. Die Quelle ist verlinkt.
12. Fußnotenzahlen haben eine Trefferfläche von 44 × 44 px und zeigen auf `#q<n>`.
13. Wortlinks: Gewicht 600, Unterstreichung 2px orange.
14. Wortvorschau nur auf dem Desktop, als `role="dialog"` mit Esc und Tab wie in F. Mobil keine Vorschau.
15. Affiliate-Links:
    - gestrichelt, mit Symbol „extern“ und Etikett „Anzeige“,
    - `rel="sponsored nofollow"`, `aria-describedby="anzeige"`,
    - der Anzeige-Hinweis im Kopf erscheint nur, wenn der Beitrag Affiliate-Links enthält.
16. Ende des Artikels in dieser Reihenfolge: Wörter (`id="woerter"`, 9 sichtbar), Quellen (3 sichtbar, `id="q<n>"`), Aktionen, Weiterlesen.
17. „Link kopieren“ kopiert die URL und zeigt einen Toast.

**Technik**

18. Unit-Tests (Vitest) für:
    - Lesezeit
    - Ersatzplatte mit und ohne Bild
    - Zustände der Übersicht (0, 1 und viele Beiträge)
    - Anzeige-Hinweis (an und aus)
    - Wortvorschau (Öffnen, Esc, mobil aus)
19. Build, Lint und Tests laufen mit Exit 0, die Ausgabe steht im Chat.
20. Offene Punkte aus I sind als `TODO(magazin):` markiert, nicht entschieden.

## K. Dateien

- `design/MagazinV1.dc.html`: die Komponente.
  - Eigenschaften: `seite` (`uebersicht` / `artikel`), `zustand` (`viele` / `eins` / `leer`), `vorschau` (`an` / `aus`) und `variante` (`v1` / `v2`).
  - Umgesetzt wird nur `v1`.
  - Die CSS-Werte in dieser Datei sind maßgeblich, wenn die SPEC etwas offen lässt.
- `design/MagazinV1*.dc.html`: die acht Boards.
- `design/magazin/*.jpg`: Beispiel-Illustrationen (Budike, Bulette, Litfaßsäule) aus deinen Vorlagen.
- `assets/*.png`: Screenshots aus der Vorschau. Kopf und Fuß sind Header und Footer v21.
