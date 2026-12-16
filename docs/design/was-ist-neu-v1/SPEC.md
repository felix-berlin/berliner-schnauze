# Handoff Spec: Was ist neu v1 (Übersicht und Versionsseite)

Stand 16. Dezember 2026. Canvas „Berliner Schnauze · aktuell“, Seite „Was ist neu v1“.

Ersetzt das heutige Layout von `/changelog` (Übersicht) und `/changelog/<version>` (Versionsseite). Header und Footer bleiben wie in Header und Footer v21. Tokens, Schriften und Linkstile folgen Magazin v1 (`handoff/magazin-v1`).

## Inhalt
- A. Regeln
- B. Übersicht
- C. Versionsseite
- D. Verhalten
- E. Barrierefreiheit
- F. Daten
- F2. Bilder, Imagor und OG-Bild
- G. Offene Punkte
- H. Abnahme-Checkliste
- I. Dateien

---

## A. Regeln

- Keine Emojis. Ich-Form, nie „wir/uns/unser/wa“.
- Pillen-Radius nur für Filter und Umschalter. Hier gilt das nur für den Schalter „Nur größere Änderungen“. Sonst haben Etiketten Radius 3, Flächen Radius 4.
- Touch-Ziele mindestens 44 × 44 px.
- Breakpoints: unter 808 mobil, ab 808 Desktop.
- Hintergrund, `--card`, `--t3`, `--line` und das Punktraster wie in Magazin v1.
- Schriften: `--font-body` für Text und Titel, Fira Sans Extra Condensed 800 für Seitentitel, Jahre, Monate und Zwischenüberschriften. Keine Fraktur außer im Logo.
- Versionsarten:
  - **Hauptversion:** x.0.0
  - **Unterversion:** x.y.0 mit y > 0
  - **Patch:** x.y.z mit z > 0

## B. Übersicht `/changelog`

### Kopf
- Container: max. 1144px, Padding 28px 24px 88px. Mobil: 16px 16px 56px.
- Brotkrumen: „Start › Was ist neu“.
- `<h1>`: „WAS IST NEU“, Fira 800, Großbuchstaben, 5rem, mobil 3rem.
- Einleitung (1,125rem, max. 34em): „Jede Version der Berliner Schnauze, die neueste zuerst. Ick schreib hier rein, was sich für dich ändert.“
- **Leiste:** Flex mit Umbruch, `justify-content: space-between`, 22px Abstand nach oben.
  - Links die Jahres-Navigation `<nav aria-label="Jahre">` mit Links 2026, 2025 und so weiter. Jeder Link 600, mindestens 44px hoch. Das aktuelle Jahr hat `aria-current="location"` und eine Unterstreichung 2px `--orange-500`.
  - Rechts der Schalter „Nur größere Änderungen“: `<button role="switch" aria-checked>`, Pillenform, Rahmen 1,5px `--line`, 0,9375rem, 600. Darin ein Schieber 34 × 20.

### Laufendes Jahr (offen)
- `<section id="j<jahr>">`.
- **Jahreskopf:** Zahl in Fira 800, 2,5rem. Daneben die Anzahl „n Versionen“ (0,9375rem, `--t3`). Darunter eine Linie 2px `--color-ink-strong`.
- **Monat:** Grid `200px | 1fr`, Abstand 40px, Trennlinie unten. Der Monatsname ist ein `<h3>` in Fira 800, 1,375rem, links. Mobil steht er darüber.
- **Eintrag** (`<li>`): Grid `64px | 1fr | auto`, Abstand 18px, Grundlinie bündig. Mobil `54px | 1fr`, 12px.
  - Versionsnummer: Fira 600, 0,9375rem, `--t3`, `tabular-nums`.
  - Titel `<h4>` als Link, ohne den Zusatz „(Version …)“.
  - Tag rechts: „30.“, nur die Zahl, 0,8125rem, `--t3`. Mobil steht er unter dem Text.
  - Einzeiler darunter, in Spalte 2.

| Art | Versionsnummer | Titel | Einzeiler | Abstand |
|---|---|---|---|---|
| Hauptversion | Fira 800, 1,375rem, Textfarbe, darunter Strich 24 × 3px `--orange-500` | 1,5rem (mobil 1,25rem), 700 | ja, 1,0625rem | 16px / 18px |
| Unterversion | wie oben normal | 1,0625rem, 700 | ja, 0,9375rem | 10px / 12px |
| Patch | wie oben normal | 1,0625rem, **600** | **nein** | 6px / 8px |

- **Schalter „Nur größere Änderungen“ an:** Patches ausblenden, Monate ohne Einträge ebenfalls. Der Zustand landet in der Adresse (`?nur=groesser`).

### Ältere Jahre (zugeklappt)
- Kopf „Ältere Jahre“: Fira 800, 1,375rem, 56px Abstand oben.
- Je Jahr ein `<details id="j<jahr>">` mit Trennlinie unten. Die `summary` ist mindestens 64px hoch und enthält:
  - die Jahreszahl (Fira 800, 2rem),
  - „n Versionen, von a bis b“ (0,9375rem, `--t3`),
  - rechts einen Pfeil nach unten, der sich beim Öffnen um 180° dreht.
- Aufgeklappt gilt derselbe Aufbau wie im laufenden Jahr: Monate und Einträge.

## C. Versionsseite `/changelog/<version>`

- Container wie Übersicht, Inhalt max. 900px, Fließtext max. 640px.
- Brotkrumen: „Start › Was ist neu › Version 6.0.0“.
- `<h1>` ist der Titel ohne Versionsnummer, zum Beispiel „Die Suche ist neu“. 3,25rem, 700, max. 18em, mobil 2,125rem.
- **Meta-Zeile darunter** (0,875rem, `--t3`): „Version 6.0.0, Hauptversion, 30. November 2026“. Bei Unterversionen und Patches entfällt „Hauptversion“. Über dem Titel stehen keine Etiketten.
- **Titelbild (nur Hauptversionen):** zwischen Meta-Zeile und Vorspann, 24px Abstand oben. Desktop 1731:908 in Inhaltsbreite (max. 900px), Radius 4, Rand 1px `color-mix(in srgb, var(--color-ink-strong) 14%, transparent)`, Hintergrund `#fcf7ef` (wie Magazin-Bildfläche). Mobil randlos (−16px links und rechts, kein Radius, kein Seitenrand), Format **4:3**. Ohne Bild entfällt der Block ganz. Details in F2.
- Vorspann: 1,25rem (mobil 1,125rem), `--color-ink-strong`, max. 34em.
- **Links zu betroffenen Seiten** (optional): Textlinks 600 mit kleinem Pfeil-Icon, zum Beispiel „Zur neuen Suche“. Mindestens 44px hoch, Abstand 24px.
- **Nutzer-Änderungen:** `<h2>` in Fira 800, 1,75rem (mobil 1,5rem), normale Schreibung. Absätze und Listen 1,125rem, `line-height` 1,7, Listenpunkte `--orange-500`.
- **Screenshots (alle Versionsarten, optional):** `<figure>` in Textbreite (640px), 28px Abstand oben und unten, Radius 4, Rand 1px `--line`. `<figcaption>` 0,875rem, `--t3`, 8px Abstand. Nie beschnitten, nur verkleinert. Optional eine eigene Hochformat-Variante für Mobil.
- Pfade wie `/wort` als `<code>`: `--font-body`, Hintergrund `--card`, Radius 3, Padding 1px 5px.
- **Verbesserungen im Hintergrund:** `<details>` standardmäßig zu, Trennlinien oben und unten, 40px Abstand oben.
  - Die `summary` ist mindestens 60px hoch und enthält den Titel (Fira 800, 1,375rem), „n Punkte“ (0,875rem, `--t3`) und den Pfeil.
  - Liste 1rem, Listenpunkte `--t3`.
- **Navigation zwischen Versionen** (`<nav aria-label="Andere Versionen">`): zwei Felder nebeneinander (`--card`, Radius 4, Padding 16px 18px), mobil untereinander.
  - Links: „Ältere Version 5.2.1“ (0,8125rem, `--t3`), darunter der Titel (1,0625rem, 700). `rel="prev"`.
  - Rechts entsprechend „Neuere Version“, rechtsbündig. `rel="next"`.
  - Bei der neuesten oder ältesten Version fehlt das jeweilige Feld ganz, ohne Platzhalter.
- Unten der Link „Alle Versionen“ mit Pfeil-Icon, mindestens 48px hoch.

## D. Verhalten

| Auslöser | Verhalten |
|---|---|
| Klick auf eine Jahres-Sprungmarke | Ist das Jahr zugeklappt: `details.open = true`, dann hinscrollen und den Fokus auf die Zusammenfassung setzen. |
| Aufruf mit `#j<jahr>` | wie oben, beim Laden |
| Link auf eine Version aus einem alten Jahr (z. B. „Ältere Version“) | Die Versionsseite öffnet sich normal. Auf der Übersicht führt „Alle Versionen“ zurück zu `#v<version>`, das Jahr wird dabei aufgeklappt. |
| Schalter „Nur größere Änderungen“ | Patches ein- und ausblenden, `aria-checked` setzen, Adresse aktualisieren |
| `prefers-reduced-motion` | Pfeil dreht sich ohne Übergang |

## E. Barrierefreiheit

- Überschriften: Jahr `h2`, Monat `h3`, Version `h4`. Auf der Versionsseite `h1` und darunter `h2`.
- Jeder Eintrag hat `id="v<version>"` als Sprungziel.
- Pfeile, Schieber und Striche haben `aria-hidden`.
- Fokus-Rahmen überall: `outline: 2px solid var(--orange-500); outline-offset: 3px`.

## F. Daten

| Feld | Nutzung | Hinweis |
|---|---|---|
| Version, Datum, Titel | überall | Titel ohne „(Version …)“; heute steht die Nummer im Titel, siehe G |
| Einzeiler | Übersicht (nicht bei Patches) | vorhanden |
| Vorspann, Abschnitte | Versionsseite | vorhanden |
| Technischer Abschnitt | `<details>` | Kennzeichnung, welcher Abschnitt technisch ist, siehe G |
| Betroffene Seiten | Links unter dem Vorspann | neu, optional: Liste aus Text und Pfad |
| Art der Version | Darstellung | aus der Nummer abgeleitet, kein eigenes Feld |
| Anzahl und Spanne pro Jahr | Jahreskopf, ältere Jahre | berechnet |

## F2. Bilder, Imagor und OG-Bild

| Art | Titelbild auf der Seite | OG-Bild |
|---|---|---|
| Hauptversion | eigenes Bild | dasselbe Bild, 1200 × 630 |
| Unterversion, Patch | keins | beim Build erzeugt (z. B. Satori): cremefarbene Fläche, „Version 5.2.1“ und Titel, rechts klein das Bild der zugehörigen Hauptversion |

**Titelbild über Imagor** (ein Original, 1731 × 908, in Payload hochgeladen):

```html
<picture>
  <source media="(max-width: 807px)"
    srcset="/img/<hash>/390x293/filters:focal(<x>,<y>):format(avif)/<datei> 1x,
            /img/<hash>/780x585/filters:focal(<x>,<y>):format(avif)/<datei> 2x">
  <img src="/img/<hash>/1800x944/filters:format(avif)/<datei>"
       width="1731" height="908" alt="" fetchpriority="high">
</picture>
```

- Fokuspunkt aus dem Payload-Upload (`focalX`/`focalY` in Prozent) durch 100 teilen. Ohne Fokuspunkt `smart` statt `focal(...)`.
- Signierte Adressen (`<hash>`), nicht `unsafe`. Die Adressbildung gehört in eine Hilfsfunktion mit Unit-Test.
- Das Titelbild bekommt den Alt-Text aus der Mediathek (Entscheidung 2026-12-16, Barrierefreiheit; ursprünglich `alt=""`). Ohne gepflegten Alt-Text bleibt es leer.
- Screenshots: `fit-in/<breite>x0`, nie beschneiden. `alt` beschreibt, was zu sehen ist.
- Bildvorgabe für die Erstellung: Motiv innerhalb der mittleren 70 % der Breite, weil der 4:3-Ausschnitt nur 1211 von 1731px breit ist. Kein Text im Bild.

## G. Offene Punkte (nicht selbst entscheiden: fragen oder `TODO(changelog):` setzen)

1. **Titel:** Heute steht „(Version 5.2.1)“ oder „Version 6.0.0:“ im Titel. Bereinigen beim Rendern oder in den Daten?
2. **Technischer Abschnitt:** Wie wird erkannt, welcher Abschnitt technisch ist? Feste Überschrift „Verbesserungen im Hintergrund“ oder ein Feld?
3. **Betroffene Seiten:** Neues Feld anlegen oder die Links aus dem Text ziehen?
4. **Pfade wie `/wort`:** Im Nutzerteil lieber als Link („die Suche“) formulieren? Das ist eine redaktionelle Frage.
5. **Felder:** Titelbild und Screenshots als Upload-Felder am Changelog-Eintrag oder als Blöcke im Text?
6. **Klick auf Screenshot:** vergrößern oder nicht?
7. **Adressen:** Bleiben `/changelog` und `/changelog/<version>`? Die Seite heißt „Was ist neu“.

## H. Abnahme-Checkliste

Jeder Punkt gilt erst als erledigt, wenn er im Chat mit Datei und Zeile belegt ist.

1. Kopf mit „WAS IST NEU“, Einleitung, Jahres-Navigation (`aria-current="location"`) und Schalter wie in B.
2. Das laufende Jahr ist offen, mit Jahreskopf, Anzahl und Monaten im Grid `200 | 1fr`.
3. Einträge im Grid `64 | 1fr | auto`, das Datum nur als Tag.
4. Drei Versionsarten wie in der Tabelle in B, Patches ohne Einzeiler.
5. Der Schalter blendet Patches aus und schreibt `?nur=groesser` in die Adresse.
6. Ältere Jahre als `<details>` mit Anzahl und Spanne, aufgeklappt im gleichen Aufbau.
7. Sprungmarken und `#j<jahr>` öffnen zugeklappte Jahre (D).
8. Versionsseite: Titel als `h1`, darunter die Meta-Zeile, keine Etiketten darüber.
9. Links zu betroffenen Seiten, sofern vorhanden.
10. „Verbesserungen im Hintergrund“ zugeklappt, mit Anzahl der Punkte.
11. Navigation zur älteren und neueren Version, ein fehlendes Feld ohne Platzhalter.
12. Titelbild nur bei Hauptversionen, Desktop 1731:908, mobil 4:3 per Imagor mit Fokuspunkt; Screenshots nur verkleinert, mit Bildunterschrift.
13. OG-Bild: Hauptversion nutzt ihr Titelbild, Unter- und Patchversionen bekommen ein erzeugtes OG-Bild.
14. Unit-Tests (Vitest) für:
    - die Versionsart aus der Nummer
    - die Gruppierung nach Jahr und Monat
    - den Schalter
    - die Navigation an den Rändern (neueste und älteste Version)
    - die Imagor-Adressen (Fokuspunkt, Signatur)
15. Build, Lint und Tests laufen mit Exit 0, die Ausgabe steht im Chat.
16. Offene Punkte aus G sind als `TODO(changelog):` markiert, nicht entschieden.

## I. Dateien

- `design/ChangelogV1.dc.html`: die Komponente. Eigenschaften `seite` (`uebersicht` / `detail`) und `technik` (`zu` / `offen`). Die CSS-Werte darin sind maßgeblich, wenn die SPEC etwas offen lässt.
- `design/ChangelogV1*.dc.html`: die fünf Boards.
- `assets/*.png`: Screenshots aus der Vorschau.
- Die Inhalte im Entwurf stammen aus der heutigen Seite und sind gekürzt. Die Anzahlen und Spannen der Jahre sind Platzhalter.
