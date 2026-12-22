# Handoff Spec: Rechtstexte v1 und Fehlerseiten v1

Stand 22. Dezember 2026. Canvas „Berliner Schnauze · aktuell“, Seiten „Rechtstexte v1“ und „Fehlerseiten v1“. Abgeglichen mit dem Repo, Commit `d876e7a`.

Betrifft `/datenschutz`, `/impressum`, jede 404 und die Antwort 503. Drei Teile, die einzeln umgesetzt werden können: Rechtstexte (C bis E), 404 (F, G), Störung (H).

**Leitlinie:** Rechtstexte ruhig und gut zu überfliegen. Fehlerseiten mit einer Idee, die weiterhilft: eine Haltestelle außer Betrieb mit Ersatzverkehr.

## Inhalt
- A. Regeln
- B. Tokens und Schrift
- C. Rechtstexte: gemeinsamer Rahmen
- D. Datenschutz
- E. Impressum
- F. 404: Seite nicht gefunden
- G. 404: Wort nicht gefunden
- H. Störung (503)
- I. Footer
- J. Zustände und Grenzfälle
- K. Barrierefreiheit
- L. Textkorrekturen in Payload (macht Felix)
- M. Offene Punkte
- N. Abnahme-Checkliste
- O. Dateien

---

## A. Regeln

- Keine Emojis. Ich-Form, nie „wir/uns/unser/wa“.
- Titel dürfen berlinern, Erklärungen sind klares Hochdeutsch.
- **Der Rechtstext kommt immer unverändert aus Payload.** Der Text im Mockup ist gekürzt und nur Layout. Claude Code ändert keinen Rechtstext.
- Umbruch: unter 808 mobil, ab 808 Desktop. In Komponenten per Container-Abfrage.
- Klickbares mindestens 44px hoch (`var(--size-tap-target)`). Ausnahme: Zeilen im Desktop-Inhaltsverzeichnis, 34px.
- Flächen und Knöpfe Radius 4. Links sind unterstrichener Text.

## B. Tokens und Schrift

Die Farben im Mockup sind Rohwerte. Im Code nur Tokens (`.claude/rules/website-styles.md`):

| Mockup | hell / dunkel | Token im Repo |
|---|---|---|
| `--page` | `#efe6db` / `#1b2127` | `--color-surface-ground`, Punkte `--color-surface-dot`, Raster 22px |
| `--card` | `#fff` / `#2e363f` | `--color-warm-sheet` |
| `--t3` | `#4a545e` / `#a8b2bc` | `--color-warm-muted` |
| `--line` | | `--line` |
| `--color-ink-strong`, `--color-body` | | `--color-text-strong`, `--color-text-body` |
| Hauptknopf | `#b23b27`, Text weiß | `--color-accent-solid`, `--color-text-on-accent` |
| Abschnittsnummer | `#cf5736` / `#e28964` | hell `--color-accent-active`, dunkel `--color-accent-icon` (das dunklere Orange hat auf der Karte nur 2,95:1) |
| Schild | `#fef9f3`, Text `#2b333b`, Strich `#b23b27` | `--sign-bg`, `--sign-text`, `--sign-accent` (hell in beiden Modi) |
| Pfosten und Schildrahmen | `#2b333b` / `#5b6874` | nächstes vorhandenes Token, sonst melden |

Fehlt ein Token, melden statt eine Farbe erfinden.

**Ziffern:** In Berlin sieht die 1 wie ein I aus („Art. 2I“). In Rechtstexten stehen Ziffern deshalb in Fira Sans.
- Eigene Schrift „Ziffern“ mit `unicodeRange: ["U+30-39"]`, gleiches Muster wie „Punkt“ in `astro.config.mjs`. Dateien liegen in `design/fonts/` (je rund 3 KB): `-300` als Gewicht 400, `-700` als 700. Der dünne Schnitt passt besser zur Strichstärke von Berlin.
- Nur im Bereich der Rechtstexte vor `--font-family-body` setzen, nicht global.

## C. Rechtstexte: gemeinsamer Rahmen

Inhaltsbreite 1040px, oben 28px, unten 96px. Mobil Rand 16px, oben 16px, unten 56px.

1. Brotkrumen „Start / Datenschutz“ (0,875rem)
2. H1: Fira 800, 4rem / mobil 2,5rem, Zeilenhöhe 0,98, normale Schreibweise. Immer aus `page.title`; ein `<h1>` am Anfang des Payload-Texts wird entfernt (Impressum hat eins, Datenschutz nicht).
3. Kopf mit Linie darunter, dann der Inhalt.

Typografie im Text (`contentHtml`): 17px, Zeilenhöhe 1,6, **höchstens 600px breit** (rund 80 Zeichen).

| Element | Aussehen |
|---|---|
| `h2` | Fira 800, 1,75rem / mobil 1,5rem, 52px Abstand davor (mobil 40px), 14px danach. Nummer in Orange, 12px vor dem Text |
| `h3` | Berlin 700, 1,0625rem, 24px davor |
| `ul` | Punkt 6px in Orange, Einzug 20px, 8px zwischen den Einträgen |
| `ul` direkt nach `h3` (oder nach dem Absatz unter `h3`) | Liste mit Trennlinien, 12px Innenabstand, ohne Punkte. `strong` am Anfang steht als eigene Zeile, `em` am Ende als eigene Zeile in 0,875rem `--color-warm-muted` |
| `code` | Festbreitenschrift, 0,875em |
| Absätze | 14px Abstand |

## D. Datenschutz

**Kopf**
- Satz: „Was diese Seite über dich speichert, warum und wie lange. Wenig Zeit? Lies Punkt 2.“ (Link auf Punkt 2, bricht nicht um)
- „Stand: 6. November 2026“: die letzte Textzeile „Stand: …“ aus Payload wandert hierher. Fehlt sie, entfällt die Zeile.
- Drei Links mit Icon, 700: „Messung abschalten“ (zum Schalter), „Meine Rechte“ (zu Punkt 17), „E-Mail schreiben“.
- Desktop rechts Kalle, `mood="shush"`, 150px, ohne `label`, steht auf der Linie. Mobil entfällt er.

**Inhaltsverzeichnis**
- Aus den `h2`. `lexicalToHtml` setzt die `id` schon (`slugifyHeading`), nichts doppelt bauen. Die Nummer am Anfang („9. “) wird abgetrennt und steht in eigener Spalte, auch in der Überschrift. Ohne Nummer bleibt die Spalte weg.
- Desktop: linke Spalte 264px, Abstand 72px, `position: sticky`, oben 88px, **`max-height: calc(100dvh - 112px)` mit eigenem Scrollen**. Sonst sind bei 720px Fensterhöhe die letzten Punkte nicht erreichbar. Der aktive Punkt (700, Linie links orange, `aria-current="location"`) rollt im Verzeichnis mit ins Bild. `initScrollSpy` aus `@utils/scrollSpy` verwenden, wie im Magazin.
- Mobil: Aufklapper „Inhalt, 18 Punkte“, klebt oben, 52px. Offen **höchstens 60dvh mit eigenem Scrollen**, Zeilen 44px. Nach dem Antippen klappt er zu.
- Sprungziele bekommen `scroll-margin-top`, damit die Überschrift nicht unter Header oder Aufklapper verschwindet.

**Karte „Das Wichtigste in Kürze“:** Der Abschnitt mit der `id` `2-das-wichtigste-in-kuerze` steht auf `--color-warm-sheet`, 1px Rand, Innenabstand 24px 28px (mobil 18px 16px). Findet sich die `id` nicht, normaler Abschnitt.

**Schalter für die Messung**
- Steht am Ende des Abschnitts zu Matomo (Überschrift enthält „Matomo“), nicht mehr ganz unten. Findet sich der Abschnitt nicht, steht er wie heute am Seitenende. **Er darf nie fehlen.**
- `<input type="checkbox" role="switch">`, feste Beschriftung „Meinen Besuch mitzählen“, 52 × 30px in einer 44px hohen Zeile. Darunter per `aria-describedby`:

| Zustand | Text |
|---|---|
| an | „**An.** Schalte es hier aus, wenn du nicht mitgezählt werden willst.“ |
| aus | „**Aus.** Dein Besuch wird nicht gezählt.“ |
| Cookie nicht speicherbar | „Dein Browser lässt das Speichern nicht zu. Erlaube Cookies und versuch es noch mal.“ Der Schalter springt zurück. |

- Logik, Cookie `mtm_consent_removed` und Laufzeit in `utils/matomoOptOut.ts` bleiben. Es ändert sich nur, was gezeichnet wird. Fokus darf beim Umschalten nicht verloren gehen (heute wird das Feld ersetzt).
- Ohne JavaScript: „Zum Abschalten braucht diese Seite JavaScript. Du kannst mir auch schreiben: mail@berliner-schnauze.wtf“.

## E. Impressum

- Zwei Spalten `1fr | 460px`, Abstand 72px. Links der Text aus Payload, darunter fest „Auch wichtig“ mit Links „Datenschutz“ und „Fehler im Wörterbuch melden“ (GitHub-Issue wie im Footer). Zwischen den Abschnitten 1px Linie, 24px Abstand.
- Rechts das Bild Hofbriefkasten, 1,2° gedreht, Radius 4, 1px Rand, Schatten, wie beim Leierkasten auf `/spenden`. Alt-Text: „Gezeichneter alter Hofbriefkasten an einer Mauer, Briefe schauen heraus“. Ausschnitt aus dem Original: x 330 bis 1395, volle Höhe.
- Mobil: Bild unter dem Text, randlos, nicht gedreht, ohne Schatten.
- E-Mail als `mailto:`, 44px hoch.
- Das Layout muss auch mit dem heutigen Text (ein Absatz mit fetten Zwischentiteln) ordentlich aussehen.

## F. 404: Seite nicht gefunden

Raster `1.1fr | 440px`, Abstand 72px, senkrecht mittig. Mobil: Text, Suche, Startseite, dann die Haltestelle. Keine Brotkrumen.

**Links**

| Teil | Text |
|---|---|
| H1 | „Blöd jelaufen, die Seite gibt’s nicht.“ |
| Text | „Vielleicht ist sie umgezogen, oder im Link steckt ein Tippfehler. Such das Wort direkt oder steig in den Ersatzverkehr um.“ 1,125rem / mobil 1rem |
| Suche | Label „Such im Wörterbuch“, Platzhalter „zum Beispiel Schrippe“, Knopf „Suchen“. Echtes `<form method="get" action="/wort">` mit `name="q"`, geht ohne JavaScript. Feld und Knopf 48px hoch, höchstens 520px breit |
| Link | „Zur Startseite“ |

**Rechts: die Haltestelle**
- Schild: 3px Rahmen, Radius 4. Kopfzeile dunkel mit „Nüscht“ (Fira 800, 2,25rem) und rechts „Haltestelle außer Betrieb“ (0,875rem, zwei Zeilen).
- Darunter die gesuchte Adresse in Festbreitenschrift, rot durchgestrichen. Nur der Pfad ohne Abfrage, dekodiert, nach 60 Zeichen mit „…“ gekürzt, **immer als Text ausgeben, nie als HTML**.
- „Ersatzverkehr“ (H2, 0,9375rem) mit vier Zeilen zu 46px:

| Ziel | Rechts daneben |
|---|---|
| Wort-Index | über 5.900 Wörter (berechnet, auf Hunderter abgerundet wie im Footer) |
| Themen | nach Themen stöbern |
| Magazin | Geschichten aus Berlin |
| Berliner oder nich? | eine Runde spielen |

- Pfosten 16px breit, Fuß 68 × 12px, Bodenlinie 2px. Kalle steht rechts daneben: `mood="dismiss"`, `size` so wählen, dass er unter das Schild passt (im Mockup 246, mobil 158), `label` „Kalle, der Berliner Bär, winkt ab“.
- Pfosten, Fuß und Boden sind reines CSS.

**Bleibt:** Status 404, `data-not-found` (Matomo), Weiterleitungen aus dem CMS in der Middleware, Title „Seite konnte nicht gefunden werden“, nicht im Cache.

## G. 404: Wort nicht gefunden

Gilt, wenn der Pfad `/wort/<slug>` ist. Gleicher Aufbau, andere linke Seite:

| Teil | Text |
|---|---|
| H1 | „„kohldamf“ kenn ick nich.“ Bindestriche werden zu Leerzeichen, nach 30 Zeichen „…“, Umlaute nicht raten |
| Text | „Das Wort steht nicht im Wörterbuch. Vielleicht wird es nur anders geschrieben.“ |
| Vorschläge | H2 „Meinst du eins davon?“, bis zu drei Wörter mit erster Bedeutung, Zeilen 48px |
| Suche | wie in F, Feld leer |
| Links | „„kohldamf“ vorschlagen“ (`/wort-vorschlagen?wort=…`, öffnet das Modal) und „Zur Startseite“ |

- Vorschläge auf dem Server mit der vorhandenen Funktion `didYouMean` aus `lib/search/run.ts` (dafür exportieren) und `getSearchIndexEntries()`. Eingabe auf `MAX_QUERY` kürzen. Die drei Wörter im Mockup sind Beispiele.
- Keine Treffer oder Fehler: Liste entfällt. Ein Fehler hier darf die 404 nie zur 503 machen.
- H1 wird als Text ausgegeben, nie als HTML.

## H. Störung (503)

Heute antwortet die Middleware mit einer Zeile Text („Service vorübergehend nicht verfügbar“). Neu ist eine gestaltete, **eigenständige HTML-Seite**.

- Sie braucht keine Datenbank, kein Payload, kein `Layout.astro`, keinen Header und keinen Footer. CSS steht im Dokument, Kalle als festes SVG.
- Oben Logo mit „Berliner Schnauze“ als Link zur Startseite.
- H1 „Hier klemmt wat.“, Text „Die Seite lässt sich gerade nicht laden. Das liegt an mir, nicht an dir. Sie lädt gleich von selbst neu.“
- Knopf „Jetzt neu laden“ (Link auf dieselbe Adresse), Link „Zur Startseite“, darunter klein „Klemmt es länger? Schreib mir: mail@berliner-schnauze.wtf“.
- Schild: Kopf „Störung / Weiterfahrt in Kürze“, eine Zeile „Nächster Versuch … in 30 Sekunden“, zählt herunter. Ohne JavaScript: „gleich von selbst“.
- Kalle `scare`, mobil 158, Desktop 246.
- Lädt nach 30 Sekunden selbst neu (`<meta http-equiv="refresh" content="30">`, geht ohne JavaScript).
- Hell und dunkel: gespeicherte Wahl, sonst `prefers-color-scheme`.
- Status 503, `Retry-After: 30`, `Cache-Control: no-store` bleiben. `<meta name="robots" content="noindex">`.
- **Nur für Seitenaufrufe:** GET oder HEAD, `Accept` enthält `text/html`, Pfad nicht unter `/api/`. Alles andere bekommt weiter die Textzeile.
- Die Antwort 429 bleibt, wie sie ist.

## I. Footer

Auf beiden 404-Varianten entfällt der Abschied („Tschüssi, wa!“, Bär und Wortschild). Sonst folgt auf eine Sackgasse ein Tschüss, und zwei Bären stehen übereinander. Neue Option an `Layout.astro` und `SiteFooter.astro`, Standard „an“. Keine Wörter fürs Schild laden, wenn er aus ist. Auch die App-Werbung entfällt dort. Auf den Rechtstexten bleibt der Footer wie heute.

## J. Zustände und Grenzfälle

| Fall | Verhalten |
|---|---|
| Rechtstext ohne `h2` (Impressum) | kein Inhaltsverzeichnis |
| Weniger als vier `h2` | kein Inhaltsverzeichnis, Text einspaltig |
| Sehr langes Wort, lange Links | brechen um, kein seitliches Scrollen |
| Pfad mit kaputter Kodierung | Rohtext zeigen, kein Fehler |
| Wortzahl nicht verfügbar | „alle Wörter von A bis Z“ |
| `/wort/` mit Unterpfad (`/wort/a/b`) | normale 404 (F) |
| 404 per Client-Navigation | gleiche Seite, Matomo-Ereignis wie heute |
| Datenbank weg bei `/datenschutz` | Störung (H) |

## K. Barrierefreiheit

- Eine H1 je Seite. Inhaltsverzeichnis als `<nav aria-label="Inhalt">`, Ersatzverkehr als `<nav>` mit seiner H2 als Name.
- Vor der durchgestrichenen Adresse steht unsichtbar „Gesuchte Adresse: “.
- Schalter: Name bleibt fest, der Zustand kommt aus `role="switch"`. Sonst liest ein Screenreader „Messung ist aus, aus“.
- Herunterzählen nicht ansagen: Zahl `aria-hidden`, daneben unsichtbar „in weniger als einer Minute“.
- Fokusreihenfolge wie sichtbar. Nach einem Sprung im Verzeichnis liegt der Fokus auf der Überschrift.
- Kontraste (gerechnet): Nebentext 5,7 bis 7,6:1, Schild 7,4:1, Knopf 5,9:1, Nummer hell 3,4:1 (große Schrift).
- Kalles Bewegung nur ohne `prefers-reduced-motion`, auch im festen SVG der Störung.

## L. Textkorrekturen in Payload (macht Felix)

Nicht Teil der Umsetzung. Diese Liste ersetzt keine Rechtsberatung.

1. **Impressum:** „§ 5 TMG“ gibt es seit Mai 2024 nicht mehr, heute ist es § 5 DDG.
2. **Postleitzahl:** Impressum und Datenschutz nennen verschiedene.
3. **Punkt 4 und 9:** Das Opt-out-Cookie heißt im Text `bs_matomo_optout`, der Code setzt `mtm_consent_removed`.
4. **Punkt 9:** „setze das Häkchen unten auf dieser Seite“ passt nicht mehr. Der Schalter steht direkt darunter und wird **aus**geschaltet.
5. **Überall:** „wir/uns/unser“ zu „ich/mir/mein“.
6. **Punkt 4:** Für die Liste mit Trennlinien zwei Zwischentitel (H3) „Cookies“ und „Im Browser gespeichert“. Je Eintrag: Name fett, Umbruch, Zweck, Umbruch, Laufzeit kursiv.
7. **Impressum:** Zwischentitel „Anbieter“ und „Kontakt“ als H2 statt fett.
8. **Meta-Beschreibung Datenschutz:** stammt noch vom alten Generator-Text.

Punkt 4 dieser Liste gleichzeitig mit dem neuen Layout veröffentlichen.

## M. Offene Punkte (entscheidet Felix)

1. **Spielname:** Startseite und Menü sagen „Berliner oder nich?“, andere Stellen „Berliner oder nicht?“. Welcher gilt? Bis dahin „nich?“ wie im Menü.
2. **Hofbriefkasten:** Wird das Bild schon in einem Magazinbeitrag benutzt, und stört die Wiederholung?
3. **KI-Bild kennzeichnen?** Offen seit `docs/design/magazin-bilder/STYLE.md`.

## N. Abnahme-Checkliste

1. Beide Rechtstexte zeigen den Payload-Text vollständig und wortgleich, nur H1 und Stand-Zeile sind versetzt.
2. Eine H1 je Seite, auch beim Impressum.
3. Inhaltsverzeichnis aus den `h2`, Nummern in eigener Spalte, aktiver Punkt markiert.
4. Bei 1280 × 720 und mobil bei 390 × 844 ist der letzte Punkt im Verzeichnis erreichbar.
5. Textspalte höchstens 600px, Ziffern in Fira Sans, nur in den Rechtstexten.
6. Schalter steht im Matomo-Abschnitt und erscheint auch, wenn der Abschnitt fehlt.
7. Umschalten setzt und löscht das Cookie wie bisher, der Fokus bleibt; alle drei Zustände getestet.
8. Impressum mit Bild; sieht auch mit dem heutigen Payload-Text ordentlich aus.
9. 404 nach F, Suche geht ohne JavaScript.
10. Wort-404 nach G, mit Treffern und ohne; Fehler in der Suche ergibt weiter 404.
11. Pfad und Wort werden maskiert: Test mit `<script>` und Anführungszeichen in der Adresse.
12. Status 404, `data-not-found`, CMS-Weiterleitungen und Cache-Verhalten unverändert.
13. 503 zeigt die gestaltete Seite auch bei abgeschalteter Datenbank; `/api/` und Nicht-HTML bekommen weiter Text.
14. 503 lädt nach 30 Sekunden neu und behält `Retry-After` und `no-store`.
15. Footer ohne Abschied nur auf den 404-Seiten, alle anderen Seiten unverändert.
16. Grenzfälle aus J getestet.
17. Barrierefreiheit nach K, axe ohne Befund in hell und dunkel.
18. `_legal-pages.scss` und `_error-page.scss` auf `mx.component` umgestellt und aus `stylelint.legacy-files.mjs` entfernt.
19. Bei 320px Breite kein seitliches Scrollen.
20. Sichtprüfung hell und dunkel bei 390 und 1280px gegen `assets/`.

## O. Dateien

| Datei | Inhalt |
|---|---|
| `assets/RechtstextV1Datenschutz*.png`, `…InhaltMobileLight.png`, `…Impressum*.png` | Rechtstexte, fünf Bilder |
| `assets/FehlerseiteV1*.png` | 404, Wort-404 und Störung, je Desktop und mobil |
| `design/RechtstextV1.dc.html`, `design/FehlerseiteV1.dc.html` | Komponenten mit allen CSS-Werten |
| `design/FooterV21.dc.html` | Footer mit der Option `abschied` |
| `design/fonts/` | Ziffern aus Fira Sans (SIL Open Font License, liegt bei) |
| `bilder/hofbriefkasten.png` | Originalbild 1731 × 908 |

Die gestrichelten Kästen „Mockup gekürzt“ und „Anschrift aus Payload“ sind Platzhalter im Mockup und kommen nicht auf die Seite. Kleine Abweichung im Mockup: das Schild der Störung zeigt 24 statt 30 Sekunden (Momentaufnahme beim Zählen).

Im Repo betroffen: `website/src/pages/[legalPages].astro`, `pages/404.astro`, `middleware/index.ts`, `components/MatomoOptOut.astro`, `utils/matomoOptOut.ts`, `components/footer/SiteFooter.astro`, `layouts/Layout.astro`, `lib/search/run.ts`, `astro.config.mjs` (Schrift) und die Tests `matomoOptOut.test.ts`, `middleware.test.ts`, `SiteFooter.test.ts`, `global-404.spec.ts`, `global-footer.spec.ts`, `on-demand.spec.ts`.
