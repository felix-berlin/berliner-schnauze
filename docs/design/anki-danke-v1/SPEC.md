# Handoff Spec: Anki Danke v1 (`/anki/danke`)

Stand 22. Dezember 2026. Canvas „Berliner Schnauze · aktuell“, Seite „Anki Danke v1 · nach dem Kauf“. Abgeglichen mit dem Repo, Commit `0011f01`.

Ergänzt `anki-v1` und beantwortet dort den offenen Punkt L5. Ersetzt Layout und Texte von `/anki/danke`. Adresse, `noindex` und Kaufzählung bleiben.

**Leitlinie:** Hierher kommt, wer gerade bezahlt hat. Erst bestätigen, dann zum Postfach schicken. Das Deck liegt nicht auf der Seite, die Mail von Polar ist der wichtigste Hinweis.

## Inhalt
- A. Regeln
- B. Tokens
- C. Aufbau
- D. Kopf und Karteikasten
- E. Schritte
- F. Hinweis und Weiter
- G. Footer
- H. Zustände und Grenzfälle
- I. Barrierefreiheit
- J. Kaufzählung und SEO
- K. Offene Punkte
- L. Abnahme-Checkliste
- M. Dateien

---

## A. Regeln

- „du“ immer klein. Ich-Form, nie „wir/uns/unser“. Keine Emojis, keine Gedankenstriche, kein `᛫`.
- Überschriften dürfen berlinern, Erklärungen sind klares Hochdeutsch.
- **Nichts erfinden:** keine E-Mail-Adresse, keine Bestellnummer, kein Preis, keine Wortzahl, keine Lieferzeit.
- **Kein Download-Knopf und kein oranger Knopf.** Die nächste Handlung passiert im Postfach. Orange als Fläche ist nur der Stempel (und das kleine Stapel-Icon).
- Klickbares mindestens 44px hoch (`var(--size-tap-target)`), auch die Brotkrumen. Ausgenommen ist der Impressum-Link im Fließtext.
- Umbruch: unter 808 mobil, ab 808 Desktop, per Container-Abfrage. Radius 4, keine Pillenform.
- Die Seite ist ohne JavaScript vollständig.

## B. Tokens

Wie `anki-v1`, Abschnitt B. Hier gebraucht:

| Teil | Mockup hell / dunkel | Token |
|---|---|---|
| Seitengrund mit Punkten | `#efe6db` / `#1b2127` | `--color-surface-ground`, `o-dot-ground` |
| Fläche von Schritt 1 | `#fff` / `#2e363f` | `--color-warm-sheet` |
| Schrittnummern, Stempelring | `#b23b27` / `#f0ac85` | `--color-text-accent` |
| Stempel, Häkchen | `#b23b27`, weiß | `--color-accent-solid`, `--color-text-on-accent` |
| Kleiner Text | `#4a545e` / `#a8b2bc` | `--color-warm-muted` |
| Linien | | `--color-border-card` |
| Karte und Namensschild am Kasten | `#fff` / `#3a4550` | **Vorschlag aus `anki-v1`:** `color.warm.flashcard` |
| Kanten von Karte und Kasten | wie Linien / `#5d6975` | **Vorschlag aus `anki-v1`:** `color.warm.flashcard-edge` |

Sind die beiden Vorschläge in `anki-v1` anders entschieden worden, gilt die Entscheidung von dort. Neue Tokens nur für diese Seite gibt es nicht.

## C. Aufbau

Inhaltsbreite 1040px, Abstand oben 28px, unten 88px. Mobil Rand 16px, oben 16px, unten 56px.

**Desktop:** Raster `1fr | 380px`, Abstand 72px, oben bündig. Links Kopf, Schritte, Weiter. Rechts Karteikasten, darunter „Heb die Mail auf“.
**Mobil:** eine Spalte: Brotkrumen, Stempel, Kopf, Schritte, „Heb die Mail auf“, Weiter. Der Karteikasten entfällt.

Reihenfolge im HTML: Kopf, Schritte, Hinweis, Weiter. Der Hinweis steht nur einmal im HTML und wird auf Desktop per Raster nach rechts gesetzt.

Die weiße Papierkarte um den ganzen Inhalt entfällt, ebenso die gestrichelte Linie über den Knöpfen.

## D. Kopf und Karteikasten

| Teil | Text und Maße |
|---|---|
| Brotkrumen | „Start / Anki-Deck / Danke“, „Anki-Deck“ auf `/anki` |
| H1 | „Danke, dit hat geklappt!“, Fira 800, 3,5rem / mobil 2,5rem, Zeilenhöhe 1, `text-wrap: balance` |
| Satz | „Mit deinem Kauf hältst du die Schnauze am Laufen.“ 1,125rem / mobil 1rem, 16px / 12px darunter |
| H2 | „So kommst du an dein Deck“, Fira 800, 2,25rem / mobil 1,75rem, 40px / mobil 24px Abstand |

**Stempel:** wie heute rund, gefüllt, gestrichelter Ring (2px, 5px Abstand), um −6° gedreht, Häkchen. 72px auf Desktop, 48px mobil.

**Karteikasten** (nur Desktop, 380 × 348px, reines CSS, kein Bild):
- Vorn eine Kastenfront, 116px hoch, obere Kante 3px, darauf ein Schild „Berliner Schnauze“.
- Dahinter steckt eine Karte mit dem Wort „Full“ (700, 2,75rem, gestrichelt unterstrichen wie auf der Übungskarte). Zwei weitere Kanten schauen je 14px darüber hinaus.
- Der Stempel sitzt auf der rechten oberen Ecke der Karte.
- Alles gerade, nur der Stempel ist gedreht. Genaue Werte in `design/AnkiDankeV1.dc.html`, Klassen `.dk__obj` bis `.dk__fr`.

**Bewegung:** Der Stempel landet einmal beim Laden: von `rotate(-18deg) scale(1.7)`, durchsichtig, zum Endzustand, 320ms, 150ms Verzögerung, `cubic-bezier(.3, 1.3, .5, 1)`. Reines CSS, nur mit `butler-mx.feature("motion")`. Sonst bewegt sich nichts.

## E. Schritte

`<ol>`, 20px / mobil 14px unter der H2. Je Schritt Raster `44px | 1fr` (mobil `32px | 1fr`), Abstand 12px, Innenabstand 22px 24px 24px (mobil 16px 16px 18px). Nummer Fira 800, 2,5rem, Akzent. Titel als H3, Fira 800, 1,5rem. Texte 17px, höchstens 34em, 10px zwischen Absätzen. Trennlinie zwischen Schritt 2 und 3.

**Schritt 1 hebt sich als einziger ab:** eigene Fläche, Rand 1px, Radius 4, Titel auf Desktop 1,75rem.

| # | Titel | Inhalt |
|---|---|---|
| 1 | Schau in deine Mails | „Polar schickt dir eine Mail mit dem Download-Link zu deinem Deck.“ |
| | | „Nichts da? Schau im Spam-Ordner nach oder ruf dein Deck direkt bei Polar ab, mit der Mail-Adresse vom Kauf.“ |
| | | Link „Deck bei Polar abrufen“ (700, Icon externer Link) auf das Kundenportal, siehe K1 |
| | | klein (0,9375rem, `--color-warm-muted`): „Beim Kauf vertippt? Dann schreib mir, meine Adresse steht im Impressum.“ Link auf `/impressum` |
| 2 | Datei laden und öffnen | „Lade über den Link die Full-Datei mit der Endung .apkg. Am Rechner doppelklicken, am Handy mit der Anki-App öffnen.“ |
| | | Link „Noch kein Anki? Hier holen“ (700, Icon externer Link) auf `https://apps.ankiweb.net/` |
| 3 | Loslernen | „Danach steht „Berliner Schnauze“ in deiner Deckliste.“ |
| | | „Hattest du schon die Lite? Anki ergänzt nur die fehlenden Wörter, und dein Lernstand bleibt.“ |

## F. Hinweis und Weiter

**Hinweis:** dasselbe Muster wie „Die Lite steckt in der Full schon drin.“ auf `/anki` (Linie oben, kleines oranges Stapel-Icon, 20 × 16px): „**Heb die Mail auf.** Über denselben Link lädst du später auch die neuen Wörter.“ Desktop 32px unter dem Karteikasten, mobil 20px unter den Schritten.

**Weiter:** 40px / mobil 32px Abstand.
- „Zum Wörterbuch“ auf `/wort`, Outline-Knopf wie auf `/anki`. Mobil volle Breite.
- „So funktioniert Anki“ auf `/anki#anki`, Textlink. Mobil zentriert darunter. Der Anker existiert schon heute. Bewusst nicht auf `/anki` allein, sonst landen frische Käufer auf der Verkaufsseite.

## G. Footer

- `footerCallout="none"`: kein Aufruf am Seitenende, das Wortschild erscheint.
- `footerSupport={false}`: Direkt nach dem Bezahlen wird nicht nochmal um Geld gebeten.

Beide Optionen gibt es in `Layout.astro` schon.

## H. Zustände und Grenzfälle

| Fall | Verhalten |
|---|---|
| Aufruf ohne `checkout_id` (Lesezeichen, direkt) | Seite sieht gleich aus, der Kauf wird nicht gezählt (wie heute) |
| Neu laden | Seite gleich, Kauf wird nicht doppelt gezählt (wie heute) |
| Portal-Adresse nicht hinterlegt | Link „Deck bei Polar abrufen“ entfällt, der Satz davor endet nach „Schau im Spam-Ordner nach.“ |
| Preis von Polar nicht erreichbar | `data-price` fehlt wie heute, auf der Seite ändert sich nichts |
| Schmale Geräte (320 bis 360px) | H1 bricht um, kein seitliches Scrollen |
| Reduzierte Bewegung | Stempel steht sofort |
| Ohne JavaScript | alles sichtbar und bedienbar, nur die Kaufzählung fehlt |

## I. Barrierefreiheit

- Eine H1, eine H2, drei H3. Die Schrittnummern sind `aria-hidden`, die Reihenfolge kommt aus der `<ol>`. Mit `list-style: none` braucht sie `role="list"`, damit Safari sie weiter als Liste ansagt.
- Karteikasten und Stempel sind `aria-hidden`. Die Bestätigung steht in der H1.
- Fokusreihenfolge: Brotkrumen, Portal-Link, Impressum, Anki-Link, Wörterbuch, So funktioniert Anki.
- Externe Links: `target="_blank"`, `rel="noopener"`, unsichtbarer Zusatz „(öffnet neue Seite)“.
- Gerechnete Kontraste: Schrittnummern 5,9 (hell, Schritt 1), 4,8 (hell, Seitengrund) und 6,4 (dunkel) zu 1, kleiner Text 7,7 und 5,7 zu 1, Häkchen 5,9 zu 1.
- Fläche von Schritt 1 hat einen echten Rand und bleibt damit auch bei erzwungenen Farben erkennbar.

## J. Kaufzählung und SEO

**Unverändert lassen:**
- das Skript in `danke.astro` mit `checkout_id`, `sessionStorage` und `trackEvent('Anki', 'Purchase Full', 'full-deck', …)`,
- die Klasse `c-anki-thanks` und `data-price` am selben Element, daran findet das Skript die Seite,
- `robots: noindex`, kein Eintrag in der Sitemap.

Neue Ereignisse gibt es nicht. Parameter aus der Adresse (`checkout_id` und was Polar sonst anhängt) nicht an Links weitergeben und nirgends ausgeben.

Title: „Danke für deinen Kauf | Berliner Schnauze“.

Die Texte bleiben im Code, wie heute. Kein neues Payload-Feld.

## K. Offene Punkte (entscheidet Felix)

1. **Kundenportal:** Die Adresse hat die Form `https://polar.sh/<name>/portal`. Der Organisationsname fehlt noch. Vorschlag: als öffentliche Umgebungsvariable neben `ANKI_DECK_FULL_CHECKOUT` in `astro.config.mjs`, in der Sandbox dann `https://sandbox.polar.sh/<name>/portal`. Laut Polar-Doku melden sich Käufer dort mit ihrer Mail-Adresse und einem Code an, den Polar ihnen schickt.
2. **Testkauf:** Steht die Full-Datei im Portal wirklich zum Download bereit, und liefert der Link aus der Mail später die aktuelle Datei? Beides ist angenommen, nicht ausprobiert.
3. **Impressum:** Der Hinweis setzt voraus, dass dort eine E-Mail-Adresse steht. Heute ist das so.

## L. Abnahme-Checkliste

1. Aufbau nach C; Papierkarte, gestrichelte Linie und beide alten Knöpfe sind weg.
2. Bei 390 × 844 sind Überschrift und Schritt 1 ohne Scrollen ganz sichtbar (im Entwurf endet Schritt 1 bei 672px).
3. Texte wörtlich nach D bis F.
4. Kein Download-Knopf, kein oranger Knopf, kein Preis, keine Wortzahl, keine Lieferzeit.
5. Der Hinweis „Heb die Mail auf“ steht einmal im HTML, auf Desktop rechts, mobil nach den Schritten.
6. Portal-Link führt zum richtigen Portal; ohne hinterlegte Adresse verschwindet er samt Satzteil.
7. „So funktioniert Anki“ springt zu `/anki#anki`.
8. Footer ohne Aufruf und ohne „Unterstütz dit Projekt“.
9. Kaufzählung: mit `checkout_id` genau ein `Purchase Full`, nach Neuladen keins, ohne `checkout_id` keins. Dafür gibt es heute keinen Test, bitte ergänzen.
10. `noindex` bleibt (`settings.spec.ts`), Seite fehlt weiter in der Sitemap.
11. Ohne JavaScript vollständig; reduzierte Bewegung ohne Animation.
12. Barrierefreiheit nach I, axe ohne Befund in hell und dunkel; Touch-Ziele mindestens 44px; bei 320px kein seitliches Scrollen.
13. `_anki-thanks.scss` nutzt weiter `mx.component` und nur semantische Tokens; die Hinweise auf die alte Papierkarte im Kopfkommentar sind angepasst.
14. Sichtprüfung hell und dunkel bei 390 und 1280px gegen `assets/`.

## M. Dateien

| Datei | Inhalt |
|---|---|
| `assets/AnkiDankeV1DesktopLight.png`, `…DesktopDark.png` | Desktop 1280 |
| `assets/AnkiDankeV1MobileLight.png`, `…MobileDark.png` | Mobil 390 |
| `design/AnkiDankeV1.dc.html` | Komponente mit allen CSS-Werten (Klassen `dk__…`, dazu `ak__…` von der Anki-Seite) |

Im Repo betroffen: `website/src/pages/anki/danke.astro`, `website/src/styles/components/_anki-thanks.scss`, `website/astro.config.mjs` (Portal-Adresse), dazu neue Tests für die Seite und die Kaufzählung. Gemeinsame Teile mit `/anki` (Schrittnummern, Hinweis mit Stapel-Icon, Tokens) nicht doppelt bauen: Ist `anki-v1` schon umgesetzt, dort wiederverwenden.
