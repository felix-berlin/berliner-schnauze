# Handoff Spec: Anki v1 (`/anki`)

Stand 22. Dezember 2026. Canvas „Berliner Schnauze · aktuell“, Seite „Anki v1 · Kaufseite fürs Kartendeck“. Abgeglichen mit dem Repo, Commit `0011f01`.

Ersetzt Layout und Texte von `/anki`. Adresse, Checkout über Polar, Lite-Download über GitHub-Releases und die Zahlen-Logik bleiben. `/anki/danke` gehört nicht dazu (siehe L).

**Leitlinie:** Erst ausprobieren, dann vergleichen, dann verstehen, dann loslegen. Hauptweg oben ist die kostenlose Lite, der Kauf kommt im Vergleich und am Seitenende. Der Karteikasten ist das eine Objekt der Seite, alles andere bleibt ruhig.

## Inhalt
- A. Regeln
- B. Tokens
- C. Aufbau
- D. Kopf und Übungskarte
- E. Lite oder Full
- F. Berliner Dialekt lernen
- G. Was ist Anki, Kalender
- H. So legste los, Fragen, Seitenende, Toast
- I. Zustände und Grenzfälle
- J. Barrierefreiheit
- K. Daten, SEO, Tracking
- L. Offene Punkte
- M. Abnahme-Checkliste
- N. Dateien

---

## A. Regeln

- Keine Emojis. „du“ immer klein. Ich-Form, nie „wir/uns/unser“. Keine Gedankenstriche in den neuen Texten, kein `᛫` als Trenner.
- Überschriften dürfen leicht berlinern, Erklärungen sind klares Hochdeutsch.
- Orange als Fläche nur bei Hauptknöpfen, Lite-Lagen und Kalendertagen. Keine Pillenform auf dieser Seite. Flächen und Knöpfe Radius 4, Kartenfächer und Kalendertage Radius 3.
- Jedes klickbare Element ist mindestens 44px hoch (`var(--size-tap-target)`), Links im Fließtext ausgenommen.
- Umbruch: unter 808 mobil, ab 808 Desktop, per Container-Abfrage. Zwischen 808 und 1100 schrumpft die Übungskarte mit (siehe D).
- **Zahlen in Fira** (`--font-condensed`): Preise, Kartenzahlen, Kalender, Schrittnummern. In Berlin sieht die 1 wie ein I aus. Im Fließtext des Mockups sind Ziffern in Fira Sans gesetzt; im Code nur übernehmen, wenn es dafür schon eine Lösung gibt, sonst weglassen.
- Nur das Bild ist gedreht. Übungskarte und Stapel liegen gerade.
- **Alle Zahlen und der Preis werden berechnet.** 603, 5.902, 5.299 und 5,99 € sind Beispielwerte aus dem Entwurf.

## B. Tokens

Die Farben im Mockup sind Rohwerte. Im Code nur semantische Tokens (`.claude/rules/website-styles.md`):

| Mockup | hell / dunkel | Token im Repo |
|---|---|---|
| `--page` | `#efe6db` / `#1b2127` | `--color-surface-ground`, Punkte über `o-dot-ground` (wie `/unterstuetzen`) |
| `--t3` (Nebentext) | `#4a545e` / `#a8b2bc` | `--color-warm-muted` |
| `--line` | | `--color-border-card` |
| `--color-ink-strong`, `--color-body` | | `--color-text-strong`, `--color-text-body` |
| Hauptknopf | `#b23b27`, Text weiß | `c-button` `primary xl` |
| Zweiter Knopf | Rand `--line`, ohne Fläche | `c-button` `outline xl` mit `--button-border-color: var(--color-border-card)`, denn der Rand ist dort sonst orange |
| Akzent (Häkchen, Schrittnummern) | `#b23b27` / `#f0ac85` | `--color-text-accent` |
| Kalendertag aktiv | `#b23b27`, Ziffer weiß | `--color-accent-solid`, `--color-text-on-accent` |
| Kalendertag leer | Textfarbe 9 % | `--color-surface-tint` |
| Lite-Lagen im Stapel | `#cf5736`, Kante `#95231b` | `--color-accent-active`, Kante `--color-accent-solid` |
| Fach inaktiv (`--well`) | `#f6efe6` / `#252c33` | nächster Wert, im Dunkeln dunkler als die Karte |
| Bildpapier | `#fef9f3` | wie das Bild auf `/unterstuetzen` |

**Fehlen im Repo, bitte vorschlagen und freigeben lassen, nicht erfinden:**

| Vorschlag | hell / dunkel | Zweck |
|---|---|---|
| `color.warm.flashcard` | `#ffffff` / `#3a4550` | Übungskarte und aktive Fächer. `--color-warm-sheet` ist im Dunkeln zu nah am Seitengrund (1,3 zu 1 statt 1,7 zu 1) |
| `color.warm.flashcard-edge` | wie `--color-border-card` / `#5d6975` | Kanten von Karte und Fächern |
| `color.warm.stack` | `#ffffff` / `#5d6975` | Lagen im Full-Stapel |
| `color.warm.stack-edge` | `#bfae97` / `#2e363f` | Kante zwischen den Lagen |

## C. Aufbau

Inhaltsbreite 1040px, Abstand oben 28px, unten 88px. Mobil Rand 16px, oben 16px, unten 56px. Abschnitte 72px auseinander, mobil 48px. H2: Fira 800, 2,25rem / mobil 1,75rem, Zeilenhöhe 1,05, normale Schreibweise.

| # | Abschnitt | Anker |
|---|---|---|
| 1 | Brotkrumen „Start / Anki-Deck“ | |
| 2 | Kopf mit Übungskarte | |
| 3 | Lite oder Full | `#preise` (Anker bleibt, im Mockup heißt er `#decks`) |
| 4 | Berliner Dialekt lernen, mit Bild | |
| 5 | Wat is’n eigentlich Anki? | `#anki` |
| 6 | So legste los | `#los` |
| 7 | Noch Fragen, wa? | |
| 8 | Aufruf am Seitenende (`FooterCalloutAnki`) | |

**Entfällt:** Dachzeilen, Balken je Buchstabe (`AnkiLetterCoverage`), Upgrade-Abschnitt, Open-Source-Abschnitt mit Stunden (`AnkiDevHours`), Plattform-Kacheln, die drei Schritte „Karte sehen / Aufdecken / Ehrlich bewerten“, die Zeitleiste. Komponenten, Styles und Tests dazu löschen. `getWakapiStats()` bleibt, die Unterstützen-Seite nutzt es.

## D. Kopf und Übungskarte

Raster `1fr | 540px`, Abstand 56px, mittig ausgerichtet. Unter 1100px Fensterbreite `1fr | 1fr` mit 40px Abstand. Mobil einspaltig: Text, Knöpfe, Zahlenzeile, Übungskarte (32px Abstand).

| Teil | Text und Maße |
|---|---|
| H1 | „Berlinerisch lernen, Karte für Karte“, Fira 800, 3,5rem / mobil 2,5rem, Zeilenhöhe 1, `text-wrap: balance` |
| Einleitung | „Berliner Dialekt als Karteikarten für Anki, mit Übersetzung und oft mit Beispielsatz. Jeden Tag ’n paar Minuten, und bald quatschst du wie ’n Ur-Berliner.“ „Anki“ verlinkt auf `#anki`. 1,125rem / mobil 1rem, höchstens 32em |
| Hauptknopf | „Lite kostenlos laden“ mit Download-Icon, `primary xl`, mobil volle Breite |
| Textlink | „Lite oder Full?“ auf `#preise`, 700, 44px hoch, mobil zentriert |
| Zahlenzeile | „Die Lite hat {liteWords} Wörter, die Full alle {totalWords} für einmalig {price}.“ 0,9375rem, `--color-warm-muted` |

### Übungskarte (`AnkiFlashcardDemo.vue`)

Aufbau von oben nach unten: Karte mit zwei Karten darunter, Kasten mit vier Fächern, Hinweiszeile. Höchstens 540px breit, feste Höhe: Kartenbereich 350px / mobil 324px, damit beim Umdrehen nichts springt.

- **Karte:** 14px schmaler als der Kasten je Seite, Rand 1px, Radius 4, kleiner Schatten. Oben links „Noch **5** heute“ (0,875rem). Mittig Artikel (1rem, Akzent, Zeile bleibt auch leer reserviert), darunter das Wort (700, 2,75rem / mobil 2,25rem, 2px gestrichelt unterstrichen). Das entspricht der echten Karte in `scripts/build_anki_decks.py`.
- **Karten darunter:** zwei gerade Kanten, 7px und 14px tiefer, je 8px schmaler. Bei zwei verbleibenden Karten eine Kante, bei einer keine.
- **Kasten:** vier Fächer nebeneinander, 4px Abstand, Front 76px hoch, obere Kante 3px. Einsortierte Karten schauen darüber hinaus: erste Karte 21px, jede weitere 7px mehr.

| Fach | Beschriftung nach dem Umdrehen | immer sichtbar |
|---|---|---|
| 1 | Nochmal | gleich |
| 2 | Schwer | morgen |
| 3 | Gut | in 3 Tagen |
| 4 | Einfach | in 1 Woche |

**Ablauf**

| Schritt | Verhalten |
|---|---|
| Frage | Fächer sind reine Anzeige (kein Knopf), Fläche ruhiger, obere Kante grau. Knopf „Antwort zeigen“ (Outline, 700). Hinweis: „Probier’s aus: umdrehen, dann einsortieren.“ |
| Antwort | Unter dem Wort Bedeutung (700, 1,25rem) und Beispielsatz (kursiv, in Anführungszeichen). Statt des Knopfs: „Wie gut hast du’s gewusst? Ab in den Kasten.“ Fächer werden zu `<button>`, Kante Orange, Bewertung als Text. Hinweis: „Je besser du’s wusstest, desto später kommt die Karte wieder.“ |
| Einsortieren | Karte fliegt ins Fach, Zähler im Fach +1, nächste Karte oben. Hinweis: „„Jieper“ siehst du in 3 Tagen wieder.“ (gleich nochmal / morgen wieder / in 3 Tagen wieder / in 1 Woche wieder) |
| „Nochmal“ | Karte kommt **unter den Stapel**, die Zahl „Noch n“ bleibt gleich. Liegt sie wieder oben, verschwindet sie aus Fach 1 |
| Ende | Karte „Fertig für heute.“ (Fira 800, 2,25rem), „So läuft das jeden Tag. Morgen ist wieder eine dran. In der Lite sind’s {liteWords} Wörter.“ Liegt nichts in Fach 2, statt des mittleren Satzes „Die nächsten warten schon im Kasten.“ Dazu „Lite kostenlos laden“ und Textknopf „Nochmal von vorn“ |

Hover auf einem aktiven Fach: Fläche `--color-accent-solid`, Text weiß.

**Bewegung** (nur mit `butler-mx.feature("motion")`)

| Element | Auslöser | Bewegung | Dauer | Kurve |
|---|---|---|---|---|
| Antwort | Umdrehen | 8px von oben, einblenden | 280ms | ease-out |
| Karte | Einsortieren | verschieben zur Fachmitte (−37,5 / −12,5 / 12,5 / 37,5 % der Breite, 272px nach unten), auf 23 % verkleinern, taucht hinter der Fachfront ab | 420ms | `cubic-bezier(.5, 0, .75, .4)` |

Bei reduzierter Bewegung wechselt die Karte sofort. Während des Flugs sind weitere Klicks wirkungslos.

**Karten:** wie heute pro Aufruf zufällig aus Wörtern mit Übersetzung und Beispielsatz, neu **fünf** Stück und mit `article`. Damit alles passt: Wort höchstens 24, Bedeutung (die ersten zwei Übersetzungen) höchstens 60, Beispiel höchstens 90 Zeichen. Gibt es weniger als fünf solche Wörter, so viele wie da sind.

Der heutige Link „Mehr zu … im Wörterbuch“ unter der Karte entfällt.

## E. Lite oder Full

H2 „Erst mal reinschnuppern oder gleich dit volle Programm?“

**Stapel** (Raster `1fr | 1fr`, Abstand 64px / mobil 20px, unten eine 3px-Linie in `--color-text-strong`)
- Je Stapel oben die Zahl (Fira 800, 3,5rem / mobil 2,5rem) und „Karten“. Mobil darüber zusätzlich „Lite“ und „Full“ (700), weil die Pläne dort untereinander stehen.
- Eine Lage ist 4px hoch und 82 % breit, jede ist um 0 bis 1,6 % nach rechts versetzt. Feste Werte, nicht bei jedem Aufruf neu würfeln.
- Full hat 39 Lagen. Lite hat `max(1, round(39 × liteWords / totalWords))` Lagen in Orange. Dieselbe Zahl oranger Lagen liegt **unten im Full-Stapel**.
- Der ganze Block ist `role="img"` mit `aria-label` „Zwei Kartenstapel im Vergleich: Lite mit {liteWords} Karten, Full mit {totalWords} Karten“.

**Pläne** (gleiches Raster, mobil untereinander mit 40px)

| | Lite | Full |
|---|---|---|
| H3 (Fira 800, 1,75rem) | Lite | Full |
| Preiszeile | **0 €**, ohne Anmeldung | **{price}**, einmal zahlen, kein Abo |
| Punkte mit Häkchen | {liteWords} Wörter, quer durch alle Buchstaben · Genug, um zu merken, ob dir das Lernen liegt | Alle {totalWords} Wörter aus dem Wörterbuch · Neue Wörter kommen gratis dazu · Nur für dich, weitergeben ist nicht erlaubt |
| Knopf | „Lite kostenlos laden“, Outline | „Full-Deck kaufen, {price}“, Primär, Icon externer Link |
| Kleingedrucktes | | Du zahlst sicher über Polar und lädst das Deck danach dort herunter. |

Auf Desktop stehen beide Knöpfe auf einer Höhe (Subgrid statt fester Mindesthöhe). Mobil volle Breite.

**Darunter** (Linie oben, höchstens 46em, davor ein kleines Stück oranger Stapel, 20 × 16px):
- „**Die Lite steckt in der Full schon drin.** Du kannst also klein anfangen. Importierst du später die Full, behält Anki deinen Lernstand und ergänzt die {missingWords} Wörter, die noch fehlen.“
- klein: „Dein Kauf hilft, den Server und neue Wörter zu bezahlen. Was das Projekt kostet, steht auf der Unterstützen-Seite.“ Link auf `/unterstuetzen`.

## F. Berliner Dialekt lernen

Raster `500px | 1fr`, Abstand 64px. Bild links, mittig zum Text. Mobil: H2, **direkt darunter das Bild**, dann der Text. Reihenfolge im HTML: H2, Bild, Text.

- H2 „Berliner Dialekt lernen, ooch inner U-Bahn“
- „Vorne steht das Berliner Wort, hinten die Bedeutung auf Hochdeutsch. Wo es passt, stehen auch der Artikel, bis zu zwei Beispielsätze und andere Wörter für dieselbe Sache dabei.“
- „Die Karten kommen aus dem Berliner Wörterbuch. Jede hat einen Link zur Wortseite, dort findest du oft mehr zu Herkunft und Aussprache.“ Link auf `/wort`.
- H3 „Für wen ist das was?“ (Berlin 700, 1,0625rem), `<dl>` mit Trennlinien:

| Wer | Text |
|---|---|
| Neu in Berlin | Du verstehst, was sie beim Bäcker, auf dem Amt und in der Kneipe sagen. |
| Mit Berliner Verwandtschaft | Du frischst die Wörter auf, die du von Oma und Opa kennst. |
| Deutsch als Fremdsprache | Du kannst schon gut Deutsch und willst auch den Dialekt verstehen. |

- „Erst mal nur stöbern? Dann schau in die Themen oder spiel eine Runde Berliner oder nich?“ Links auf `/themen` und `/games/berliner-oder-nicht`.

**Bild** `karteikasten`, 6:5. Desktop um −1,2° gedreht, 1px Rand, Radius 4, Schatten. Mobil randlos in voller Breite, nicht gedreht, ohne Schatten. Über Imagor, `width` und `height` setzen, `loading="lazy"`.
- Alt-Text: „Gezeichneter Karteikasten auf einer Bahnbank, eine orange Karte schaut heraus, daneben eine Stulle und eine Thermoskanne“
- Bildunterschrift: „Früher Kasten, heute App.“ (kursiv, 0,8125rem)

## G. Was ist Anki, Kalender

Raster `1fr | 472px`, Abstand 64px, mittig. Mobil Kalender unter dem Text, 32px Abstand.

- H2 „Wat is’n eigentlich Anki?“
- „Anki ist eine Karteikarten-App. Sie merkt sich, was du schon kannst, und zeigt dir jede Karte kurz bevor du sie vergessen würdest.“
- „Was sitzt, siehst du immer seltener. Was nicht sitzt, kommt bald wieder. Das Prinzip heißt verteilte Wiederholung, auf Englisch Spaced Repetition.“
- „Zehn neue Wörter am Tag sind ein guter Anfang. Damit hast du die Lite nach rund zwei Monaten einmal durch.“

**Kalender**, H3 „Ein Wort, drei Monate, sechsmal dran“ (Berlin 700, 1rem)
- 98 Tage, sieben Zeilen zu 14 Tagen, von links nach rechts. Nach sieben Tagen 8px Lücke. Quadrate, Abstand 4px / mobil 3px, Radius 3.
- Markiert mit Ziffer sind die Tage 0, 1, 4, 11, 32 und 92 (ab 0 gezählt, das sind die aufaddierten Abstände).
- Das Raster ist `aria-hidden`. Die Legende darunter ist eine `<ol>` in zwei Spalten: 1 heute · 2 einen Tag später · 3 drei Tage später · 4 eine Woche später · 5 drei Wochen später · 6 zwei Monate später.
- klein: „Jedes Kästchen ist ein Tag, jede Zeile zwei Wochen. Beispiel für ein Wort, das du immer mit „Gut“ einsortierst.“

## H. So legste los, Fragen, Seitenende, Toast

**So legste los** (`id="los"`, H2 mit `tabindex="-1"`): `<ol>`, drei Spalten `1.35fr | 1fr | 1fr`, Abstand 48px, mobil untereinander mit 32px. Schrittnummer Fira 800, 2,5rem, Akzent; Titel als H3, Fira 800, 1,5rem.

1. **Anki holen**: Liste mit Trennlinien, Zeile mindestens 48px, alle auf `https://apps.ankiweb.net/`:

| Gerät | rechts |
|---|---|
| Windows, macOS, Linux | kostenlos |
| Android | kostenlos |
| iPhone und iPad | kostet einmalig |
| Im Browser | zum Weiterlernen |

2. **Deck laden**: „Am besten zuerst die Lite. Du bekommst eine Datei mit der Endung .apkg.“ Textlink „Lite kostenlos laden“.
3. **Datei öffnen**: „Am Rechner doppelklicken, am Handy mit der Anki-App öffnen. Danach steht „Berliner Schnauze“ in deiner Deckliste. Falls nicht: in Anki „Datei“ und dann „Importieren“ wählen.“

Darunter klein: „Lernst du auf mehreren Geräten? Mit einem AnkiWeb-Konto bleibt dein Lernstand überall gleich.“

**Noch Fragen, wa?** Raster `260px | 1fr`, Abstand 64px, H2 links. Vorhandenes Akkordeon, Zeile mindestens 56px, die erste Frage offen.

| Frage | Antwort |
|---|---|
| Brauch ich Anki dafür? | Ja. Anki ist die App, in der du das Deck lernst. Für Windows, macOS, Linux und Android ist sie kostenlos, für iPhone und iPad gibt’s AnkiMobile als Kauf-App. Im Browser kannst du mit AnkiWeb weiterlernen. |
| Verliere ich meinen Fortschritt, wenn ich von Lite auf Full wechsle? | Nee. Du importierst die Full einfach dazu und musst nichts löschen. Karten, die du schon hast, behalten ihren Lernstand. Es kommen nur die fehlenden dazu. |
| Wie lange brauche ich für alle Wörter? | Das hängt davon ab, wie viele neue Karten du dir am Tag vornimmst. Mit zehn am Tag bist du mit der Lite nach rund zwei Monaten einmal durch. Für die Full brauchst du mit zwanzig am Tag etwa zehn Monate. Dazu kommen die Wiederholungen. |
| Welche Wörter sind in der Lite? | Rund 10 % des Wortschatzes, gleichmäßig über alle Buchstaben verteilt. So kriegst du einen ehrlichen Eindruck vom ganzen Deck. |
| Wie bezahle ich die Full? | Der Kauf läuft über Polar. Nach dem Klick auf „Full-Deck kaufen“ wirst du dorthin weitergeleitet und bekommst das Deck nach der Zahlung zum Download. |
| Kriege ich neue Wörter, wenn das Wörterbuch wächst? | Na klar, die Updates sind im Kauf mit drin. Ruf den Download-Link aus deiner Kauf-Mail nochmal auf, lade die aktuelle Datei und importier sie in Anki. Dein Lernstand bleibt. |
| Darf ich die Full an Freunde weitergeben? | Leider nein, die Full ist nur für dich. Die Lite darfste dagegen gerne teilen. |

**Seitenende** (`FooterCalloutAnki`): Titel bleibt. Text „{totalWords} Wörter Berliner Schnauze für {price}. Weniger als ’ne Currywurst mit Pommes, und neue Wörter kriegste ohne Aufpreis nachjeliefert.“ Knopf „Full-Deck kaufen, {price}“ mit Icon externer Link, daneben Textlink „Lite kostenlos laden“. Der Rest des Footers bleibt.

**Toast nach dem Lite-Download:** jeder Lite-Link (Kopf, Übungskarte, Plan, Schritt 2, Seitenende) löst zusätzlich zum Download `createToastNotify` aus:

| Feld | Wert |
|---|---|
| `id` | `anki-lite` (mehrfaches Klicken ersetzt, stapelt nicht) |
| `status` | `success` (schließt wegen der Aktion nicht von selbst) |
| `title` | Deck wird jeladen |
| `text` | Die Datei liegt gleich in deinen Downloads. Jetzt fehlt nur noch Anki. |
| Aktion | „So geht’s weiter“: zu `#los` scrollen (sanft nur ohne reduzierte Bewegung) und die H2 fokussieren |

Der Link bleibt ein normaler `<a download>`. Der Toast darf den Download nie verzögern oder verhindern.

## I. Zustände und Grenzfälle

| Fall | Verhalten |
|---|---|
| Kein Lite-Link (`getLiteDeckDownloadUrl()` leer) | Alle Lite-Knöpfe entfallen. Im Kopf wird „Full-Deck kaufen, {price}“ der Hauptknopf. Im Plan „Download derzeit nicht verfügbar.“ Schritt 2: „Lade das Deck über den Link aus deiner Kauf-Mail.“ |
| Kein Checkout-Link | Kaufen-Knöpfe entfallen, im Plan „Kommt bald.“ (wie heute) |
| Weder Lite noch Checkout | Kopf ohne Knöpfe, nur „Lite oder Full?“ |
| Kein Preis (Polar nicht erreichbar) | Knopf „Full-Deck kaufen“, Zahlenzeile „Die Lite hat … Wörter, die Full alle ….“, Preiszeile „Einmal zahlen, kein Abo“, kein Product-Markup. Nirgends „undefined“ oder leere Kommas |
| Keine Wörter mit Beispiel | Übungskarte entfällt, Kopf einspaltig, höchstens 640px |
| Weniger als fünf Karten | Zähler und Stapel passen sich an |
| Langes Wort | bricht um (`overflow-wrap: anywhere`), die Karte wächst nicht |
| Kein Bild gepflegt | Abschnitt F einspaltig, Text höchstens 38em |
| Toast ohne Popover-Unterstützung | kein Toast, Download läuft normal |
| Ohne JavaScript | Übungskarte zeigt die erste Frage ohne Knopf und ohne Hinweiszeile. Downloads, Kauf, Anker und Fragen gehen |

## J. Barrierefreiheit

- Eine H1, danach H2 je Abschnitt, H3 nur darunter. Abschnitte mit `aria-labelledby`.
- Übungskarte: `role="group"`, `aria-label` „Übungskarte zum Ausprobieren“. Hinweiszeile `aria-live="polite"`. Fächer sind vor dem Umdrehen keine Knöpfe und nicht fokussierbar.
- **Fokus:** Der gedrückte Knopf verschwindet, deshalb wandert der Fokus. Nach „Antwort zeigen“ auf Fach 1, nach dem Einsortieren auf „Antwort zeigen“, am Ende auf „Lite kostenlos laden“, nach „Nochmal von vorn“ auf „Antwort zeigen“. Immer mit `preventScroll`. Beim Laden der Seite nie Fokus setzen.
- Name eines Fachs: „Gut, in 3 Tagen“ (sichtbarer Text, kein `aria-label`).
- Externe Links: `target="_blank"`, `rel="noopener"`, unsichtbarer Zusatz „(öffnet neue Seite)“.
- Sprungziele bekommen `scroll-margin` für den klebenden Header.
- Gerechnete Kontraste: Nebentext auf der Seite 6,3 (hell) und 7,5 (dunkel) zu 1, auf der Übungskarte 7,7 und 4,6 zu 1, weiß auf Orange 5,9 zu 1.
- Aktive Fächer bei erzwungenen Farben erkennbar (`base/_forced-colors.scss`).

## K. Daten, SEO, Tracking

**Bleibt im Code:** Wortfilter, `LITE_WORDS`, Preis, Lite-Link, `Astro.cache`. Neu berechnet: `missingWords = totalWords − liteWords`.

**Payload-Global `anki`.** Vorschlag nach dem Muster von `support-page` (Standardtexte in `payload/src/lib/ankiPage.ts`, leeres Feld zeigt den Text aus dieser Spec):
- Texte: H1, Einleitung, Überschriften, Absätze der Abschnitte E bis H, Zielgruppen, Bildunterschrift, Alt-Text, SEO-Titel und -Beschreibung. Platzhalter `{liteWords}`, `{totalWords}`, `{missingWords}`, `{price}`.
- Neu: `image` (Upload `media`).
- `liteFeatures`, `fullFeatures`, `faqs` bleiben. Ihre Inhalte in der Produktion sind noch die alten Texte („Du“ groß, Gedankenstriche, acht Fragen). Sie werden **nach** dem Deployment im Admin ersetzt, nicht per Migration.
- `steps` wird nicht mehr gelesen. Feld erst in einem späteren Release löschen und in `payload/CLAUDE.md` unter „Pending contract“ eintragen, weil das alte `web` es beim Ausrollen noch liest.
- Im Code bleiben: Texte der Übungskarte, Knopf-Beschriftungen, Geräteliste, Kalender, Toast, `aria-label`s, Linkziele.
- Migration nur ergänzend. Seed (`siteContent.ts`, `e2e.ts`) auf die neuen Texte bringen; `ANKI_CONTENT` hängt auch an einer alten Migration, die weiter laufen muss.

**SEO**
- Title: „Berlinerisch lernen mit Anki-Karteikarten | Berliner Schnauze“ (61 Zeichen).
- Description: „Berliner Dialekt lernen mit Anki: Lite mit {liteWords} Wörtern kostenlos laden oder alle {totalWords} Wörter für einmalig {price}. Mit Übersetzung und Beispielen.“ (rund 146 Zeichen; ohne Preis „oder alle {totalWords} Wörter kaufen“).
- `Product`-Markup bleibt unverändert. Neu: `BreadcrumbList` wie auf `/unterstuetzen`.
- OG-Bild: das Standardbild bleibt (`defaultOgImage`). Das neue Bild ist 6:5 und würde für 1200 × 630 zu stark beschnitten.
- Alle Texte stehen im HTML vom Server, auch geschlossene Antworten.

**Tracking** (`docs/claude/website-tracking.md` mitpflegen, Aktionsnamen nicht ändern, daran hängen Matomo-Ziele)

| Aktion | Name | Änderung |
|---|---|---|
| `Download Lite` | `hero`, `pricing` | bleibt |
| `Download Lite` | `demo-done`, `steps`, `farewell` | neu |
| `Click Buy Full` | `pricing`, `farewell` | bleibt; `hero` nur noch ohne Lite-Link |
| `Click Anki App` | Gerätename | bleibt, `download` entfällt |
| `Demo Flip`, `Demo Rate`, `FAQ Open` | wie heute | bleibt |
| `Demo Done` | `anki-demo` | neu |
| `Lite Next Steps` | `toast` | neu |
| `Click GitHub`, `Click Word Link` | | entfällt |

## L. Offene Punkte (entscheidet Felix)

1. **Neue Tokens:** die vier Vorschläge aus B freigeben oder andere nennen?
2. **Umfang im CMS:** alle Seitentexte pflegbar (Vorschlag aus K) oder nur Bild, Punkte und Fragen?
3. **Zufällige Übungskarten:** Es können auch derbe Wörter erscheinen, wie heute. So lassen, das Thema Schimpfwörter ausschließen oder feste Wörter auswählen?
4. **AnkiWeb:** „Im Browser, zum Weiterlernen“ nimmt an, dass man eine .apkg-Datei nicht direkt in AnkiWeb importieren kann. Bitte einmal prüfen.
5. **`/anki/danke`** nutzt noch „Du“ groß. Gleich mit angleichen?
6. **Spielname:** Sichtbar heißt es überall „Berliner oder nich?“, nur der SEO-Titel der Spielseite sagt „Berliner oder Nicht?“. Diese Spec nutzt „nich?“.
7. **KI-Bild:** Auf `/unterstuetzen` nicht gekennzeichnet. Hier genauso?

## M. Abnahme-Checkliste

1. Aufbau und Reihenfolge nach C; alles unter „Entfällt“ ist weg, samt Komponenten, Styles und Tests.
2. Bei 390 × 844 sind H1, Hauptknopf und der Anfang der Übungskarte ohne Scrollen sichtbar.
3. Übungskarte: Ablauf nach D ganz durchgespielt, auch „Nochmal“ mit richtigem Zähler und richtigem Fach.
4. Beim Umdrehen und Einsortieren verschiebt sich nichts unterhalb der Karte.
5. Reduzierte Bewegung: kein Flug, gleicher Ablauf. Schnelle Doppelklicks zählen nur einmal.
6. Fokus wandert nach J, geprüft nur mit Tastatur.
7. Lagen im Stapel sind aus den Wortzahlen berechnet, die Lite liegt orange unten in der Full.
8. Alle Zahlen und der Preis sind berechnet; „603“, „5.902“, „5.299“ und „5,99“ stehen nicht im Seitencode.
9. Bild mobil direkt unter der H2, randlos; Desktop gedreht; kein Springen beim Laden.
10. Kalender markiert die Tage 0, 1, 4, 11, 32, 92; der Screenreader liest nur die Legende.
11. Jeder Lite-Link lädt die Datei und zeigt genau einen Toast; „So geht’s weiter“ springt zu `#los` und setzt den Fokus.
12. Seitenende mit Kaufen-Knopf und Lite-Link; Footer sonst unverändert.
13. Alle Grenzfälle aus I sind getestet.
14. Barrierefreiheit nach J, axe ohne Befund in hell und dunkel.
15. Touch-Ziele mindestens 44px; bei 320px Breite kein seitliches Scrollen.
16. Payload nach K mit Migration; `steps` noch vorhanden und unter „Pending contract“ vermerkt.
17. SEO und Tracking nach K; die Matomo-Aktionen `Download Lite`, `Click Buy Full` und `Demo Flip` heißen unverändert.
18. Neue und geänderte Styles nutzen `mx.component` und nur semantische Tokens.
19. Sichtprüfung hell und dunkel bei 390, 900 und 1280px gegen `assets/`; Snapshots `anki-*` neu, mit Begründung.

## N. Dateien

| Datei | Inhalt |
|---|---|
| `assets/AnkiV1DesktopLight.png` | Desktop, hell, Frage |
| `assets/AnkiV1DesktopDark.png` | Desktop, dunkel, Antwort aufgedeckt |
| `assets/AnkiV1MobileLight.png` | Mobil, hell, Antwort aufgedeckt |
| `assets/AnkiV1MobileDark.png` | Mobil, dunkel, zwei Karten einsortiert |
| `assets/AnkiV1KarteZustaende.png` | Übungskarte, vier Zustände |
| `assets/AnkiV1GeladenDesktopLight.png`, `…GeladenMobileDark.png` | Toast nach dem Lite-Download |
| `bilder/karteikasten.png` | Originalbild zum Hochladen in Payload (1374 × 1145) |
| `design/AnkiV1.dc.html` | Komponente mit allen CSS-Werten und der Ablauflogik der Übungskarte |
| `design/FooterV21.dc.html` | Footer mit dem Aufruf `slot="anki"` |

Im Repo betroffen: `website/src/pages/anki.astro`, `components/anki/*`, `components/footer/FooterCalloutAnki.astro`, `services/payload/site.ts`, `styles/pages/_anki.scss`, `styles/components/_anki-*.scss` (außer `_anki-thanks.scss`), `styles/components/_footer-callout.scss`, Token-Dateien, `payload/src/globals/Anki.ts` (samt Migration, Typen, Seed), `payload/CLAUDE.md`, `.claude/rules/payload-globals.md`, `docs/claude/website-tracking.md` und die Tests `components/anki/*`, `FooterCalloutAnki.test.ts`, `payloadSite.test.ts`, `global-footer.spec.ts`, `visual-baseline.spec.ts`. Der Hinweis auf feste Stunden bei `/anki` in `website/CLAUDE.md` und `visual-baseline.spec.ts` gilt danach nur noch für `/unterstuetzen`.
