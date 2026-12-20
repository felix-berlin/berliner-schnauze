# Handoff Spec: Themen v1 (Themenseite und Übersicht)

Stand 20. Dezember 2026. Canvas „Berliner Schnauze · aktuell“, Seite „Themen v1 · Themenseite und Übersicht“.

Ersetzt das heutige Layout von `/themen/<slug>` (Kachelraster aller Wörter) und `/themen`. Header und Footer bleiben wie in Header und Footer v21. Tokens, Schriften, Links und Affiliate-Kennzeichnung folgen Magazin v1 (`handoff/magazin-v1`).

Ziel: Eine Themenseite ist ein Register zum Nachschlagen. Wer kommt, will wissen, was ein Wort heißt, ohne jedes Wort anzuklicken. Deshalb stehen Wort und Bedeutung in einer Zeile, alle Wörter auf einer Seite (Suche, Strg+F, SEO), mit schneller Navigation per Buchstabe und Suche.

## Inhalt
- A. Regeln
- B. Themenseite
- C. Übersicht `/themen`
- D. Verhalten
- E. Barrierefreiheit
- F. Daten
- G. SEO
- H. Offene Punkte
- I. Abnahme-Checkliste
- J. Dateien

---

## A. Regeln

- Keine Emojis. Ich-Form, nie „wir/uns/unser/wa“.
- Pillenform nur für die Filter-Pillen „Überschneidung mit anderen Themen“. Karten, Knöpfe und Suchfeld Radius 4, Etiketten und aktiver Buchstabe Radius 3.
- Touch-Ziele mindestens 44 × 44 px, auch jeder Listeneintrag.
- Breakpoints: unter 808 mobil, ab 808 Desktop.
- Hintergrund mit Punktraster, `--card`, `--t3`, `--line` wie Magazin v1 und Was ist neu v1:
  - hell: `--page #efe6db`, `--card #fff`, `--t3 #4a545e`
  - dunkel: `--page #1b2127`, `--card #2e363f`, `--t3 #a8b2bc`
  - `--line: var(--rule-card)`
- Schriften: `--font-body` für Text. Fira Sans Extra Condensed 800 für H1, H2, Buchstaben, typischen Satz, Wörter in den Einstiegskarten. Keine Fraktur außer im Logo; h1–h4 explizit auf `--font-body` setzen, weil das DS Fraktur vorgibt.
- **Zahlen** (Anzahlen in Pillen, Treffern, Übersicht) in Fira 600 mit `tabular-nums` (Klasse `.nm`). In Berlin sieht die 1 wie ein I aus.

## B. Themenseite `/themen/<slug>`

Container max. 1144px, Padding 28px 24px 88px, mobil 16px 16px 56px. Reihenfolge:

### B1. Kopf
- Brotkrumen „Start › Themen › <Name>“, 0,875rem, `--t3`. Jeder Eintrag `white-space: nowrap`, damit „›“ nicht allein umbricht.
- `<h1>` aus dem neuen Feld H1 (siehe F), z. B. „Berliner Schimpfwörter & Beleidigungen“. Fira 800, Großbuchstaben, 3,5rem, mobil 2,25rem, `line-height` .95, max. 13em.
- Beschreibung (`description`), 1,125rem (mobil 1rem), max. 36em, 16px Abstand.
- Sprunglink „Zu allen 548 Wörtern“ mit Pfeil nach unten, 600, mindestens 44px hoch, Ziel `#alle`.

### B2. Typischer Satz
- Nur wenn `typischerSatz` gesetzt ist, sonst entfällt der Block ganz.
- `<p>` in Fira 800, 4rem (mobil 2,5rem), `line-height` 1, max. 15em, Textfarbe, 44px Abstand oben (mobil 32px). Anführungszeichen „…“ in Textfarbe, nicht hängend.
- Darunter `<small>` „Ein typischer Satz aus diesem Thema“, 0,9375rem, `--t3`, 14px Abstand.
- Das ist das einzige laute Element der Seite. Nichts daneben vergrößern.

### B3. Zum Einstieg
- H2 „Zum Einstieg“: Fira 800, 1,75rem (mobil 1,5rem), 64px Abstand oben (mobil 48px), 16px unten.
- Bis zu 8 Wörter des Themas mit Beispielsatz. Grid 4 Spalten, Abstand 16px. Mobil 2 Spalten, Abstand 8px.
- Karte: `--card`, Radius 4, Padding 16px 18px 18px (mobil 12px 12px 14px). Inhalt:
  - Wort als Link, Fira 800, 1,625rem (mobil 1,25rem).
  - Erste Bedeutung, 0,9375rem (mobil 0,8125rem), `--t3`.
  - Erster Beispielsatz als `<q>`, 1rem (mobil 0,875rem), 8px Abstand oben.
- Auswahl siehe F. Weniger als 4 passende Wörter: Block entfällt.

### B4. Alle Wörter von A bis Z
- H2 „Alle 548 Wörter von A bis Z“ mit `id="alle"`.
- **Suchfeld:** `<label>` mit Lupe und `<input type="search">`, Platzhalter „Wort oder Bedeutung suchen“, max. 560px, mindestens 48px hoch, Rand 1,5px `--line`, Radius 4, `--card`. Fokus: Randfarbe `--orange-500`. Mit Eingabe erscheint rechts ein Knopf „Suche leeren“ (44 × 44, X-Icon).
- **Filter-Pillen:** Legende „Überschneidung mit anderen Themen:“ (0,875rem, `--t3`), darunter bis zu 5 Pillen `<button aria-pressed>`: Name des anderen Themas und Anzahl gemeinsamer Wörter. Pille 44px hoch, Rand 1,5px `--line`, Radius 999px, 0,9375rem, 600. Aktiv: Hintergrund Textfarbe, Text `--page`. Mobil eine Zeile, waagerecht scrollbar, Rand bis zum Bildschirmrand.
- **Buchstabenleiste (Desktop):** `<nav aria-label="Buchstaben">`, klebt oben (`position: sticky`, `top` = Header-Höhe, falls der Header klebt, sonst 0), Hintergrund `--page`, Linie oben 1px `--line`, unten 2px Textfarbe.
  - A bis Z gleichmäßig verteilt, je mindestens 40 × 44, Fira 800 1,25rem.
  - Buchstaben ohne Wörter (hier C, X, Y): `<span aria-hidden>`, Farbe `--t3` 45 %, nicht klickbar.
  - Aktueller Buchstabe (Scroll-Position): `aria-current="location"`, Hintergrund Textfarbe, Text `--page`, Radius 3.
  - Rechts, mit Trennlinie, ein Lupen-Knopf (44 × 44, `aria-label="Im Thema suchen"`): scrollt zum Suchfeld und fokussiert es.
- **Leiste mobil:** statt der Buchstaben eine klebende Zeile:
  - Knopf „A–Z“ mit Raster-Icon (Radius 4, Rand 1,5px `--line`, 44px hoch, `aria-expanded`, `aria-controls`). Offen: Hintergrund Textfarbe.
  - Daneben der aktuelle Buchstabe (Fira 800, 1,375rem) und „31 Wörter“ (0,875rem, `--t3`).
  - Rechts der Lupen-Knopf.
  - Offen klappt darunter ein Raster auf: 6 Spalten, Abstand 4px, Felder 44px hoch, `--card`, Radius 3, Fira 800 1,25rem. Aktueller Buchstabe dunkel gefüllt, leere Buchstaben grau ohne Fläche. Tipp auf einen Buchstaben springt und schließt das Raster.
- **Buchstabenabschnitt:** `<section id="b-<B>" aria-labelledby>`, Grid `96px | 1fr`, Abstand 32px, Trennlinie unten. `scroll-margin-top` = Höhe der klebenden Leiste plus Header.
  - Buchstabe als `<h3>` Fira 800, 3,5rem, klebt in seiner Spalte (`position: sticky`). Mobil darüber, 2,5rem, nicht klebend.
  - Wörter als Glossar, siehe G (`<dl>` empfohlen). Desktop 2 Spalten, Abstand 40px; mobil 1 Spalte.
  - **Eintrag:** die ganze Zeile ist der Link (mindestens 44px hoch): Wort 700, 1,0625rem, Textfarbe; darunter Bedeutungen mit „; “ verbunden, 0,9375rem, `--t3`. Hover: nur das Wort unterstrichen. Trennlinie oben 1px `--line` 60 %. Wörter ohne Bedeutung: nur das Wort.
- **Reihenfolge:** alphabetisch, Umlaute wie Grundbuchstabe, Groß- und Kleinschreibung egal. Ä, Ö, Ü stehen unter A, O, U.

### B5. Zum Weiterlesen (Affiliate)
- Zwischen A–Z-Liste und Verwandten Themen. H2 „Zum Weiterlesen“.
- Bis zu 3 Karten, Desktop 3 Spalten (Abstand 16px), mobil untereinander (10px).
- Karte ist ein Link (`rel="sponsored nofollow"`, `target="_blank"`): Rand 1px **gestrichelt** `--line`, Radius 4, kein Hintergrund, Padding 14px 16px 16px 14px. Grid `64px | 1fr`, Abstand 14px.
  - Cover 64px breit, 2:3, Radius 3, `imageUrl` mit `alt=""`. Ohne Bild: cremefarbene Fläche `#fcf7ef` mit Buch-Icon in `#c4502e`.
  - Zeile oben: Kategorie (`badge`, 0,8125rem, `--t3`) und Etikett „Anzeige“ (Fira 600, 0,75rem, Rand 1px, Radius 3).
  - Titel 1,0625rem, Textfarbe, gestrichelt unterstrichen, mit Icon für externe Links.
  - Kurztext 0,9375rem, `--t3`.
- Darunter, 0,8125rem, `--t3`: „Links mit dem Hinweis „Anzeige“ sind Affiliate-Links. Kaufst du darüber, bekomme ich eine kleine Provision. Für dich bleibt der Preis gleich. Als Amazon-Partner verdiene ich an qualifizierten Verkäufen.“ Der letzte Satz kommt aus `disclaimers` je Plattform.
- Keine Anzeigen zwischen Einstiegskarten oder in der A–Z-Liste.

### B6. Verwandte Themen
- H2 „Verwandte Themen“, Liste mit Linie oben 2px Textfarbe.
- Bis zu 5 Themen mit den meisten gemeinsamen Wörtern. Zeile ist ein Link, Padding 14px 0 15px, Trennlinie unten:
  - Name Fira 800, 1,375rem.
  - „44 gemeinsame Wörter, zum Beispiel Appelfatzke, Schnösel, Stoffel“, 0,9375rem, `--t3`.
- Darunter Link „Alle Themen“ mit Pfeil, mindestens 48px hoch.

### B7. Zustände der Liste
| Zustand | Darstellung |
|---|---|
| Standard | alle Wörter, Leiste mit allen Buchstaben |
| Suche mit Treffern | unter den Pillen `role="status"`: „**43 von 548 Wörtern** passen zu „dumm“, gesucht in Wort und Bedeutung.“ Liste zeigt nur Treffer, gruppiert nach Buchstaben; Fundstellen als `<mark>` (Hintergrund `--orange-500` 28 %, Radius 2). Buchstaben ohne Treffer in der Leiste grau. |
| Pillen aktiv | wie Suche, Satz: „**43 von 548 Wörtern** stehen auch in Körper.“ Mehrere Pillen: Wörter, die in mindestens einem der gewählten Themen stehen. Suche und Pillen kombinieren mit UND. |
| Keine Treffer | Linie oben 2px, H3 „Keine Treffer für „Pfannkuchen“ in diesem Thema“, Text „Gesucht habe ich in allen 548 Wörtern und ihren Bedeutungen. Vielleicht steht das Wort in einem anderen Thema.“, Links „Im ganzen Wörterbuch suchen“ (Suche mit diesem Begriff) und „Suche leeren und alle Wörter zeigen“. Leiste ausgeblendet. |
| Thema ohne Wörter | Seite nicht erreichbar (404) und nicht in der Übersicht. |

## C. Übersicht `/themen`

- Brotkrumen „Start › Themen“. H1 „Berlinerisch nach Themen“ wie B1.
- Einleitung: „Berlinerisch nach Lebenslagen sortiert. Viele Wörter stehen in mehreren Themen, „Tachchen“ zum Beispiel im Stadtleben, beim Essen und bei den Schimpfwörtern.“ (Beispiel aus den Daten wählen, nicht erfinden.)
- Liste alphabetisch, Linie oben 2px Textfarbe, 40px Abstand. Jede Zeile ein Link, Padding 16px 0 18px (mobil 14px 0 15px), Trennlinie unten. Grid `1fr | 180px`:
  - links: Name Fira 800, 2rem (mobil 1,5rem); darunter drei Beispielwörter, 0,9375rem, `--t3`.
  - rechts: „273 Wörter“, darunter ein Balken 4px (Grund `--t3` 22 %, Füllung `--orange-500`), Breite = Anzahl / größtes Thema. Mobil ohne Balken.
- Hover: Name unterstrichen, 2px.
- Themen mit 0 Wörtern erscheinen nicht.

## D. Verhalten

| Auslöser | Verhalten |
|---|---|
| Scrollen durch die Liste | aktueller Buchstabe per IntersectionObserver; Leiste und mobile Anzeige aktualisieren (`aria-current="location"`). |
| Klick auf Buchstaben | scrollt zum Abschnitt, Fokus auf dessen `<h3>` (`tabindex="-1"`), Adresse `#b-<B>`. |
| Aufruf mit `#b-<B>` | Sprung beim Laden. |
| Eingabe im Suchfeld | filtert live (Entprellung 150 ms), ab 2 Zeichen, ohne Groß/Klein und Umlaut-Unterschiede (ä = a), in Wort und allen Bedeutungen. |
| Pille antippen | `aria-pressed` umschalten, Liste filtern. |
| Such- und Filterzustand | in der Adresse (`?q=dumm&auch=koerper,geld`), per `history.replaceState`. |
| Lupen-Knopf | scrollt zum Suchfeld, fokussiert es. |
| „A–Z“ mobil | Raster auf und zu; Escape und Tipp außerhalb schließen; Fokus bleibt im Knopf bzw. springt nach Auswahl zum Abschnitt. |
| `prefers-reduced-motion` | Sprünge ohne `smooth`. |
| ohne JavaScript | alle Wörter und Buchstaben-Links funktionieren; Suche, Pillen und A–Z-Raster sind ausgeblendet. |

## E. Barrierefreiheit

- Überschriften: H1, H2 für Abschnitte, H3 für Buchstaben. Wörter sind keine Überschriften.
- Trefferzahl in `role="status"` (wird vorgelesen).
- Suchfeld mit sichtbarem Icon und unsichtbarem Label „In diesem Thema suchen“.
- Graue Buchstaben `aria-hidden` und nicht fokussierbar.
- Fokus-Rahmen überall: `outline: 2px solid var(--orange-500); outline-offset: 3px`.
- Klebende Leiste verdeckt Fokusziele nicht (`scroll-margin-top` / `scroll-padding-top`).

## F. Daten

| Feld | Quelle | Hinweis |
|---|---|---|
| Name, Slug, Beschreibung, typischer Satz | `themen` | vorhanden |
| **H1** | `themen`, neu | z. B. „Berliner Schimpfwörter & Beleidigungen“. Name allein passt nicht überall („Berliner Berliner Stadtleben“). Fallback: Name. |
| Wörter | `words` mit `themen` enthält Thema | nur veröffentlichte, Wort `berlinerisch`, Bedeutungen `translations[].translation` |
| Zum Einstieg | Wörter mit Beispiel | siehe H, bis dahin: Wörter mit `examples`, nach Aufrufen sortiert, höchstens 8 |
| Überschneidungen | berechnet | für jedes andere Thema: Anzahl Wörter, die in beiden stehen; die 5 größten, mindestens 5 gemeinsame |
| Beispiele bei Verwandten Themen | berechnet | 3 gemeinsame Wörter |
| Beispielwörter in der Übersicht | siehe H | |
| Zum Weiterlesen | Global `affiliate.books` | erst Titel mit diesem Thema in `themen`, dann `alleThemen`, höchstens 3; Hinweistext aus `disclaimers` |
| Anzahlen | berechnet | beim Build |

## G. SEO

- `<title>`: aus `meta.title`; Vorschlag für dieses Thema: „548 Berliner Schimpfwörter von A bis Z, mit Bedeutung“. Die heutige „Top-Liste“ passt nicht mehr.
- Alle Wörter im HTML vom Server. Suche und Pillen blenden nur aus.
- Adressen mit `?q=` oder `?auch=`: `<link rel="canonical">` auf die Grundadresse.
- Liste als `<dl>`: `<dt>` mit Link auf das Wort, `<dd>` mit den Bedeutungen (in einem `<div>` je Eintrag, damit die ganze Zeile klickbar bleibt).
- Schema: `DefinedTermSet` (Name, Beschreibung, URL) mit `hasDefinedTerm` als `DefinedTerm` (name, description, url); `BreadcrumbList`. Kein FAQ-Schema.
- Themen unter ca. 20 Wörtern: `noindex`, bis genug Wörter drin sind.

## H. Offene Punkte (nicht selbst entscheiden: fragen oder `TODO(themen):` setzen)

1. **H1-Feld:** neu anlegen am Thema? Name des Feldes?
2. **Zum Einstieg:** Feld am Thema für eine kuratierte Auswahl (Beziehung zu Wörtern, max. 8) oder automatisch? Wenn automatisch: wonach sortieren (Aufrufe vorhanden?)
3. **Beispielwörter in der Übersicht:** Feld am Thema oder automatisch (die ersten drei der Auswahl aus 2)?
4. **Abwertende Begriffe:** Kennzeichnung „abwertend“ in der Liste? Gibt es dafür ein Feld?
5. **Doppelte Einträge** (Achtgroschenjunge / Achtjroschenjunge u. a.): als Alternativwörter zusammenführen ist Datenpflege, nicht Teil dieser Umsetzung.
6. **Wortart-Filter:** nicht umsetzen, solange kaum Wörter eine Wortart haben (14 von 548).
7. **`noindex`-Schwelle** für kleine Themen: 20 Wörter?

## I. Abnahme-Checkliste

Jeder Punkt gilt erst als erledigt, wenn er im Chat mit Datei und Zeile belegt ist.

1. Kopf mit Brotkrumen (ohne Umbruch vor „›“), H1 aus Feld mit Fallback, Beschreibung, Sprunglink.
2. Typischer Satz nur wenn vorhanden, Größen wie B2.
3. Zum Einstieg: bis 8 Karten mit Wort, Bedeutung, Beispiel; Desktop 4, mobil 2 Spalten; entfällt unter 4.
4. Suchfeld mit Leeren-Knopf, Suche in Wort und Bedeutung, ohne Umlaut-Unterschiede, mit `<mark>`.
5. Filter-Pillen aus berechneten Überschneidungen, `aria-pressed`, Kombination mit Suche.
6. Trefferzahl in `role="status"`, Leer-Zustand wie B7.
7. Desktop-Buchstabenleiste klebend, leere Buchstaben grau, aktueller Buchstabe markiert, Lupen-Knopf.
8. Mobil: A–Z-Knopf mit Raster, aktueller Buchstabe mit Anzahl, Lupen-Knopf.
9. Buchstabenabschnitte mit klebendem Buchstaben (Desktop), Liste als `<dl>`, ganze Zeile klickbar, mindestens 44px.
10. Zum Weiterlesen: Auswahlregel aus F, Kennzeichnung „Anzeige“, `rel="sponsored nofollow"`, Hinweistext.
11. Verwandte Themen mit Anzahl und drei Beispielen, Link „Alle Themen“.
12. Übersicht mit H1 „Berlinerisch nach Themen“, Zeilen mit Anzahl und Balken, Themen ohne Wörter ausgeblendet.
13. Zahlen in Fira (`.nm`).
14. Such- und Filterzustand in der Adresse, Canonical auf die Grundadresse, Schema `DefinedTermSet` und `BreadcrumbList`.
15. Ohne JavaScript: komplette Liste und Buchstaben-Links funktionieren.
16. Unit-Tests (Vitest) für:
    - Sortierung und Buchstabenzuordnung (Umlaute, Groß/Klein)
    - Suche (Umlaute, Bedeutungen, Mindestlänge)
    - Überschneidungen und Pillen-Filter
    - Auswahl „Zum Weiterlesen“
17. Build, Lint und Tests laufen mit Exit 0, die Ausgabe steht im Chat.
18. Offene Punkte aus H sind als `TODO(themen):` markiert, nicht entschieden.

## J. Dateien

- `design/ThemaV1.dc.html`: die Komponente. Eigenschaften `seite` (`thema` / `uebersicht`), `zustand` (`standard` / `suche` / `leer`), `raster` (`zu` / `offen`). Die CSS-Werte darin sind maßgeblich, wenn die SPEC etwas offen lässt.
- `design/Thema*.dc.html`, `design/ThemenV1*.dc.html`: die sieben Boards.
- `assets/*.png`: Screenshots aus der Vorschau.
- Inhalte im Entwurf sind echte Daten aus dem CMS (Thema „Schimpfwörter & Beleidigungen“, 548 Wörter). Der Entwurf zeigt nur A und B; ein gestrichelter Hinweis steht für C bis Z und gehört nicht in die Umsetzung. Die Cover sind Platzhalter.
