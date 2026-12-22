# Handoff Spec: Unterstützen v1 (`/spenden`)

Stand 22. Dezember 2026. Canvas „Berliner Schnauze · aktuell“, Seite „Unterstützen v1 · Spendenseite“. Abgeglichen mit dem Repo, Commit `d876e7a`.

Ersetzt das heutige Layout von `/spenden`. Die Adresse bleibt `/spenden`, nur die Seite heißt im Text „Unterstützen“. Header wie heute, Footer v21 mit einer Ergänzung (Abschnitt H).

**Leitlinie:** Bitte, Betrag, Knopf, dann der Beleg, warum es Geld braucht. PayPal ist der eine Hauptweg, alles andere ist da, aber leiser.

## Inhalt
- A. Regeln
- B. Tokens
- C. Aufbau
- D. Kopf mit Beträgen
- E. Was dahintersteckt und Kassenbon
- F. Mit Krypto
- G. Ohne Geld helfen, Gut zu wissen, Schluss
- H. Footer
- I. Zustände und Grenzfälle
- J. Barrierefreiheit
- K. Daten, SEO, Tracking
- L. Offene Punkte
- M. Abnahme-Checkliste
- N. Dateien

---

## A. Regeln

- Keine Emojis. Ich-Form, nie „wir/uns/unser/wa“.
- Überschrift, Beträge und Bon dürfen leicht berlinern, Erklärungen sind klares Hochdeutsch.
- Nirgends „keine Werbung“ oder „keine Tracker“ versprechen: Es gibt Affiliate-Links und Matomo.
- Orange als Fläche nur beim PayPal-Knopf. Pillenform nur bei den Beträgen (Auswahl). Netz-Etiketten Radius 3, Flächen und Knöpfe Radius 4.
- Jedes klickbare Element ist mindestens 44px hoch (`var(--size-tap-target)`).
- Umbruch: unter 808 mobil, ab 808 Desktop. In Komponenten per Container-Abfrage.
- **Zahlen in Fira Sans Extra Condensed** (Beträge, Stunden, Euro). In Berlin sieht die 1 wie ein I aus.
- Höchstens zwei schräge Papierstücke auf der Seite: Bild und Bon. Nichts Drittes drehen (die Footer-Karte kommt dazu).

## B. Tokens

Die Farben im Mockup sind Rohwerte. Im Code nur semantische Tokens (`.claude/rules/website-styles.md`):

| Mockup | hell / dunkel | Token im Repo |
|---|---|---|
| `--page` | `#efe6db` / `#1b2127` | `--color-surface-ground`, Punkte `--color-surface-dot`, Raster 22px |
| `--card` (Pillen) | `#fff` / `#2e363f` | `--color-warm-sheet` |
| `--well` (Icon-Kästchen, Etiketten) | `#f6efe6` / `#252c33` | `--color-warm-card2` (nächster Wert, weicht leicht ab) |
| `--t3` (Nebentext) | `#4a545e` / `#a8b2bc` | `--color-warm-muted` |
| `--line` | | `--line` |
| `--color-ink-strong` | | `--color-text-strong` |
| `--color-body` | | `--color-text-body` |
| Hauptknopf | `#b23b27`, Text weiß | `--color-accent-solid`, `--color-text-on-accent` |
| Icons in Kästchen | `#cf5736` | `--color-accent-active` (nur Schmuck) |
| „Kopiert“ | `#2e7d4f` / `#6cc08b` | `--ok` auf `--color-warm-sheet` |
| Papier vom Bon | `#fef9f3`, Text `#2b333b`, Rot `#b23b27` | `--sign-bg`, `--sign-text`, `--sign-accent` (hell in beiden Modi) |
| QR-Code | `#14191e` auf `#fff` | wie `BonPlayerCode.vue`: `#000` auf `#fff`, in beiden Modi |

Fehlt ein Token, melden statt eine Farbe erfinden.

## C. Aufbau

Inhaltsbreite 1040px, Abstand oben 28px, unten 88px. Mobil Rand 16px, oben 16px, unten 56px. Abschnitte 72px auseinander, mobil 48px.

1. Brotkrumen „Start / Unterstützen“ (0,875rem)
2. Kopf mit Beträgen und Bild
3. Was dahintersteckt
4. Mit Krypto (`id="krypto"`)
5. Ohne Geld helfen
6. Gut zu wissen
7. Schlusssatz

H2: Fira 800, 2,25rem (mobil 1,75rem), Zeilenhöhe 1,05, normale Schreibweise, keine Großbuchstaben. Unterzeile 17px, `--color-warm-muted`, 8px darunter, höchstens 38em.

Es entfallen: Dachzeile „Projekt unterstützen“, die Häkchen-Merkmale (`donationHighlights`), die Nummern 01/02, die Karten um die Abschnitte.

## D. Kopf mit Beträgen

Raster `1.12fr | 0.88fr`, Abstand 56px, oben bündig. Mobil einspaltig in dieser Reihenfolge: Titel, Einleitung, Beträge, PayPal, Plattformen, Krypto-Link, **dann** das Bild. So bleibt der PayPal-Knopf im ersten Bildschirm.

| Teil | Text und Maße |
|---|---|
| H1 | „Haste ma ’nen Euro?“, Fira 800, 4rem / mobil 2,5rem, Zeilenhöhe 0,98 |
| Einleitung | „Berliner Schnauze ist kostenlos und bleibt es, ohne Paywall und ohne Anmeldung. Ich baue das Wörterbuch allein, nach Feierabend. Wenn es dir gefällt, kannst du hier etwas zurückgeben.“ 1,125rem / mobil 1rem, höchstens 32em |
| Beträge | `<fieldset>`, `<legend>` „Was darf’s sein?“ (700, 0,9375rem). Vier Radio-Pillen: „’ne Schrippe **1 €**“, „’ne Molle **4 €**“ (vorausgewählt), „’n Monat Server **20 €**“, „Anderer Betrag“. 44px hoch, Innenabstand 13px, Abstand 6px, umbrechend |
| Pille gewählt | Fläche `--color-text-strong`, Text `--color-surface-ground` |
| PayPal-Knopf | `<a>`, mindestens 64px hoch, höchstens 440px breit (mobil volle Breite), 14px unter den Pillen. Karten-Icon im 40px-Kästchen (weiß 16 %), „**4 €** mit PayPal geben“ (700, 1,125rem), darunter „Einmalig, über dein PayPal-Konto“ (0,875rem), rechts Icon für externen Link |
| Zwischenzeile | „Oder über eine dieser Plattformen“ (0,875rem) |
| Plattformen | Liste mit Trennlinien, höchstens 440px, Zeile mindestens 56px: Icon im 36px-Kästchen, Name (700), Untertitel, Icon für externen Link |
| Untertitel | GitHub Sponsors „Einmalig oder monatlich“ · Ko-fi „Einen Kaffee spendieren, auch monatlich“ · Buy me a coffee „Einen Kaffee ausgeben“ |
| Krypto-Link | „Lieber mit Krypto? Zu den Adressen“, Link auf `#krypto` |

**Verhalten der Beträge**
- Die Auswahl ändert Beschriftung und Ziel des Knopfs: `https://paypal.me/<Name>/4EUR`. Betrag **und** Währung anhängen; ohne `EUR` nimmt PayPal die Standardwährung des Kontos.
- „Anderer Betrag“: Knopf „Mit PayPal geben“, Link ohne Betrag.
- Der Server liefert den Knopf schon mit 4 € aus. Ohne JavaScript sind die Pillen ausgeblendet (`@media (scripting: none)`), der Knopf funktioniert.
- Hover und Fokus wie die vorhandene `c-button`-Variante `primary`.

**Bild**
- Desktop: Hochformat 4:5 (`leierkasten-hoch`), um 1,2° gedreht, 1px Rand, Radius 4, Schatten. Statisch, keine Animation.
- Mobil: Querformat (`leierkasten-quer`) ungeschnitten, randlos in voller Breite, nicht gedreht, ohne Schatten. **Nicht auf 4:3 zuschneiden**, sonst fehlen Hut und Räder.
- `<picture>` mit `media="(max-width: 807px)"`, Größen über Imagor, Muster wie `heroSources` in `pages/changelog/[version].astro`. `width` und `height` setzen.
- Bildunterschrift „Ohne Musikanten, aber mit Hut.“ (kursiv, 0,8125rem).
- Alt-Text: „Gezeichneter Leierkasten auf Kopfsteinpflaster, davor ein umgedrehter Hut mit ein paar Münzen“.

## E. Was dahintersteckt und Kassenbon

Raster `1fr | 340px`, Abstand 64px, mittig ausgerichtet. Mobil der Bon unter den Zahlen, höchstens 340px, zentriert, 36px Abstand.

- H2 „Was dahintersteckt“, Unterzeile „Meine Zeit schenke ich dem Projekt gern. Die laufenden Kosten zahle ich bisher aus eigener Tasche.“
- `<dl>` mit zwei Zahlen, zwei Spalten (mobil untereinander). Zahl Fira 800, 4,5rem / mobil 3,25rem, Einheit Fira 600, 1,375rem:

| Beschriftung | Zahl | Erklärung |
|---|---|---|
| Zeit am Code | 1.240 Stunden | „Gemessen mit Wakapi seit <Monat Jahr>, live. Die Recherche zu den Wörtern ist nicht mitgezählt.“ |
| Kosten seit dem Start im Januar 2022 | 1.200 Euro | „Hochgerechnet: 60 Monate mal die heutigen Kosten.“ |

- Die Zeile „Beispielzahlen“ und das gestrichelte Feld „Monat Jahr“ sind Platzhalter im Mockup und kommen **nicht** auf die Seite.

**Bon**
- Papier `--sign-bg`, Festbreitenschrift 0,875rem, um −1,5° gedreht (mobil −1°), Schatten per `drop-shadow`, damit er dem Zackenrand folgt. Innenabstand 28px 24px 30px.
- Zackenrand oben und unten per CSS-Maske: 12px breite, 6px hohe Bögen. Genaue Maske in `design/UnterstuetzenV1.dc.html`, Klasse `.un__bonp`.
- Inhalt als echte `<table>`: Kopf „Berliner Schnauze / Kosten pro Monat“, je Posten eine Zeile (Server 12,00 · Domain .wtf 3,50 · Backups, E-Mail 4,50), „Summe 20,00 €“ (700), in Rot „Zeit, 1.240 Std … 0,00 €“, Fuß „Stand 12/2026 / Danke, kiek ma wieder rin!“
- Die gestrichelten Linien gehören zum Bon und sind erlaubt.

## F. Mit Krypto

- H2 „Mit Krypto“, Unterzeile „Adresse kopieren und im eigenen Wallet einfügen. Die Leerzeichen sind nur zum Lesen, kopiert wird ohne.“
- Liste mit Trennlinien, eine Zeile pro Adresse. Raster `220px | 1fr | auto`. Mobil: Name links, Kopieren rechts, Adresse darunter über die volle Breite.
- **Name:** das erste Netz aus `chains`. Hat die Adresse weitere Netze, steht darunter ein Knopf „auch für 7 weitere Netze“ (Anzahl berechnet, `aria-expanded`), der die übrigen Netze als Etiketten zeigt.
- **Adresse:** Festbreitenschrift 0,9375rem / mobil 0,875rem, in Vierergruppen. Die Abstände sind reines CSS, keine Zeichen. Bei `0x…` steht `0x` für sich, danach Vierergruppen.
- **Kopieren:** Knopf mit Text, mobil nur Symbol (Name im `aria-label`). Kopiert die Adresse ohne Leerzeichen, zeigt 2 Sekunden „Kopiert“ mit Haken in `--ok`. Feste Mindestbreite 132px, damit nichts springt.
- **QR-Code** (nur ab 808, mobil weglassen): Knopf „QR-Code“ neben „Kopieren“, klappt unter der Adresse auf.
  - 176 × 176px samt weißem Rand von 4 Modulen, Fehlerkorrektur M. Daneben „**Mit der Wallet-App scannen**“ und „Netz: Bitcoin“, bei mehreren Netzen „Netz: Ethereum oder eins der 7 weiteren Netze“.
  - Inhalt ist nur die Adresse, ohne `bitcoin:` oder `ethereum:`.
  - Es ist immer nur einer offen, damit die Kamera nicht den falschen erwischt.
  - `uqr` ist schon im Projekt; erst beim Klick laden, wie in `BonPlayerCode.vue`.
- Hinweis unter der Liste (0,9375rem, ruhig, ohne Kasten): „Nimm bitte das Netz, das bei der Adresse steht. Sonst kommt dein Geld womöglich nicht an.“

**Adressen niemals abtippen, auch nicht aus Mockup oder Bildern.** Sie kommen ausschließlich aus dem Payload-Global `company`.

## G. Ohne Geld helfen, Gut zu wissen, Schluss

**Ohne Geld helfen**, Unterzeile „Ein Wort oder ein Link hilft genauso.“ Vier Spalten, Abstand 24px, Linie oben. Mobil eine Liste mit Icon links.

| Titel (700, unterstrichen) | Text | Ziel |
|---|---|---|
| Wort vorschlagen | Fehlt ein Wort? Jeder Vorschlag macht das Wörterbuch besser. | Link auf `/wort-vorschlagen`; das Modal öffnet `initVorschlagTriggers` von selbst |
| Fehler melden | Direkt auf der Wortseite oder auf GitHub. | GitHub-Issue, wie im Footer |
| Seite weitersagen | Schick einen Link an Leute, die Berlin mögen. | `navigator.share` mit der Startseite, sonst Link kopieren; Muster `share()` in `WordActions.vue` |
| Stern auf GitHub geben | Damit mehr Leute das Projekt finden. | Repo auf GitHub |

**Gut zu wissen:** vorhandenes Akkordeon (`@components/accordion`), alle zu, Zeile mindestens 56px.

| Frage | Antwort |
|---|---|
| Wofür nutzt du das Geld? | Zuerst für die laufenden Kosten. Was übrig bleibt, fließt ins Wörterbuch, zum Beispiel in neue Funktionen. |
| Bekomme ich eine Spendenquittung? | Nein. Berliner Schnauze ist ein privates Projekt und kein gemeinnütziger Verein. Deshalb kann ich keine Spendenbescheinigung ausstellen. |
| Wie beende ich eine monatliche Unterstützung? | Direkt auf der Plattform, über die du unterstützt, zum Beispiel in deinem GitHub- oder Ko-fi-Konto. Ich selbst kann das nicht für dich beenden. |
| Was erfährst du über mich? | Nur das, was die jeweilige Plattform an mich weitergibt. Bei Krypto sehe ich nur die Adresse, von der die Zahlung kommt. |

**Schluss:** „Danke fürs Vorbeischauen, ob mit Euro oder ohne.“ Fira 600, 1,375rem / mobil 1,25rem, 48px Abstand (mobil 36px), ohne Kasten.

## H. Footer

- Auf `/spenden` entfällt der Block „Unterstütz dit Projekt“, sonst steht die Bitte doppelt da. Neue Option an `Layout.astro` und `SiteFooter.astro`, Standard bleibt „an“. Auf allen anderen Seiten ändert sich nichts.
- Ohne den Block zwei Spalten `1fr 1.4fr`, mobil eine.
- `footerCallout="none"`, damit statt der App-Werbung das Wortschild erscheint, wie im Entwurf.

## I. Zustände und Grenzfälle

| Fall | Verhalten |
|---|---|
| Wakapi nicht erreichbar (`hours` = 0) | Block „Zeit am Code“ und die Zeile „Zeit“ auf dem Bon entfallen |
| Startdatum von Wakapi fehlt oder liegt vor Januar 2022 | „Gemessen mit Wakapi, live. …“ ohne „seit“ |
| Keine Kosten gepflegt | Bon und Kostenzahl entfallen |
| Weder Stunden noch Kosten | ganzer Abschnitt entfällt |
| Kein PayPal-Eintrag | Beträge und Hauptknopf entfallen, die Liste bleibt |
| Unbekannte Plattform | Zeile mit Herz-Icon, ohne Untertitel (wie heute) |
| Keine Adressen | Krypto-Abschnitt und Sprunglink entfallen |
| Kein Bild gepflegt | Kopf einspaltig, höchstens 640px breit |
| Kopieren schlägt fehl | Toast `error`: „Kopieren ging nich“ / „Markier die Adresse und kopier sie von Hand.“ |
| QR-Code lädt nicht | an seiner Stelle: „Der QR-Code lässt sich gerade nicht anzeigen. Nimm bitte „Kopieren“.“ |
| Ohne JavaScript | Plattformen, PayPal, Adressen, Fragen gehen. Kopieren und QR-Code erscheinen erst nach dem Laden, der Platz dafür bleibt reserviert |

## J. Barrierefreiheit

- Eine H1, danach H2 je Abschnitt; Abschnitte mit `aria-labelledby`.
- Fokusreihenfolge gleich der sichtbaren: Beträge (eine Tab-Station, Pfeiltasten), PayPal, Plattformen, Krypto-Link, dann die Abschnitte. Das Bild ist nicht fokussierbar.
- Externe Links: `target="_blank"`, `rel="noopener"`, unsichtbarer Zusatz „(öffnet neue Seite)“.
- Adresse: Die Vierergruppen sind `aria-hidden`, die ganze Adresse steht unsichtbar daneben. Diese Kopie bekommt `user-select: none`, sonst landet die Adresse beim Markieren doppelt in der Zwischenablage. Die sichtbare Adresse bekommt `user-select: all`.
- „Adresse für Bitcoin kopieren“ bleibt das `aria-label` (heutiger Wortlaut). Erfolg über **eine** höfliche Live-Region: „Bitcoin-Adresse kopiert“. Der heutige Toast „Adresse kopiert“ entfällt, sonst wird es doppelt angesagt.
- QR-Knopf: `aria-expanded`, `aria-controls`, `aria-label` „QR-Code für Bitcoin“. Der Code hat `role="img"` und `aria-label` „QR-Code mit der Bitcoin-Adresse“.
- Bon: `<th scope="row">`. „0,00 €“ bei der Zeit mit unsichtbarem Zusatz „, nicht berechnet“.
- Kontraste (gerechnet): Weiß auf Knopf 5,9:1, Nebentext hell 6,3:1 und dunkel 7,6:1, Rot auf Bon 5,6:1. „Kopiert“ in `--ok` braucht im hellen Modus die weiße Fläche (auf dem Seitengrund nur 4,1:1).
- Gewählte Pille auch bei erzwungenen Farben erkennbar (`base/_forced-colors.scss`).
- Bewegung nur beim Pfeil der Aufklapper, nur mit `butler-mx.feature("motion")`.

## K. Daten, SEO, Tracking

**Global `company`**, neue Felder, alle freiwillig (eine reine Ergänzung, also ohne Risiko beim Ausrollen):

| Feld | Typ | Zweck |
|---|---|---|
| `costs` | Array: `label` (Text), `amount` (Zahl, Euro pro Monat) | Posten auf dem Bon |
| `costsAsOf` | Datum | „Stand 12/2026“ |
| `projectStart` | Datum, Vorgabe 2022-01-01 | Hochrechnung |
| `donationImagePortrait`, `donationImageLandscape` | Upload `media` | Bild hoch und quer |
| `donationImageCaption` | Text | Bildunterschrift |

- `platforms` und `wallets` bleiben unverändert. PayPal erkennen am Host `paypal.me`, nicht am Namen.
- `donationHighlights` wird nicht mehr gelesen. Das Feld erst in einem späteren Release löschen und in `payload/CLAUDE.md` unter „Pending contract“ eintragen.
- Beträge samt Namen, Untertitel und Fragen stehen im Code.
- **Hochrechnung:** Summe der Posten × angefangene Monate seit `projectStart`, einschließlich des laufenden (Januar 2022 bis Dezember 2026 = 60), auf 10 € gerundet. Monate und Betrag ausrechnen, nicht eintragen.
- **Stunden:** `getWakapiStats()` gibt es schon. Um ein freiwilliges `since` ergänzen; die Schnittstelle liefert es als `data.range.start_date`. Alte Cache-Dateien ohne `since` müssen weiter gehen. Die Anki-Seite nutzt dieselbe Funktion und darf sich nicht ändern.
- Zahlen mit `toLocaleString("de-DE")`.

**SEO**
- Title „Berliner Schnauze unterstützen“. Description: „Berliner Schnauze ist kostenlos. Wenn dir das Wörterbuch gefällt, kannst du es mit PayPal, GitHub Sponsors, Ko-fi, Buy me a coffee oder Krypto unterstützen.“ Die heutige Beschreibung sagt „werbefrei“ und muss weg.
- OG-Bild: das Querformat, 1200 × 630 über Imagor, mit Alt-Text.
- Sitemap, Menü und `llms.txt` bleiben.

**Tracking** (`docs/claude/website-tracking.md` mitpflegen)
- Bleibt: `Donation` / `copy-address` / Netz.
- Neu: `Donation` / `open-platform` / Name der Plattform; `Donation` / `show-qr` / Netz. Den gewählten Betrag nicht erfassen.

## L. Offene Punkte (entscheidet Felix)

1. **Kosten:** 12,00 / 3,50 / 4,50 € sind Beispielzahlen. Echte Posten und Stand?
2. **Projektstart:** Januar 2022 ist das Anlagedatum des GitHub-Repos. Richtig als Start der Kosten?
3. **Ko-fi:** „auch monatlich“ stimmt nur, wenn monatliche Unterstützung im Ko-fi-Konto eingeschaltet ist.
4. **Fragen:** Alle vier Antworten sind Vorschläge, vor allem Spendenquittung und „Was erfährst du über mich?“.
5. **Vorauswahl 4 €:** so lassen oder nichts vorauswählen?
6. **Schrippe für 1 €:** Betrag und Name so lassen?
7. **KI-Bild kennzeichnen?** Offen seit `docs/design/magazin-bilder/STYLE.md`, betrifft auch dieses Bild.

## M. Abnahme-Checkliste

1. Aufbau und Reihenfolge nach C; Dachzeile, Merkmale, Nummern und Abschnittskarten sind weg.
2. Bei 390 × 844 ist der PayPal-Knopf ohne Scrollen ganz sichtbar, das Bild steht unter den Zahlungswegen.
3. Jeder Betrag ändert Beschriftung und Link (`/1EUR`, `/4EUR`, `/20EUR`, ohne Betrag).
4. Bild: ab 808 hoch und gedreht, darunter quer und ungeschnitten; kein Springen beim Laden.
5. Stunden kommen aus `getWakapiStats()`, Kosten und Monate sind berechnet; weder „Beispielzahlen“ noch „Monat Jahr“ auf der Seite.
6. Bon ist eine Tabelle, Zackenrand oben und unten, in beiden Modi helles Papier.
7. Adressen stammen nur aus `company`; keine Adresse steht im Seitencode.
8. Kopieren liefert exakt die Adresse aus `company`, ohne Leerzeichen; auch von Hand markiert.
9. Der QR-Code ergibt beim Auslesen im Test für jede Adresse exakt den Wert aus `company`; immer nur einer offen; mobil keiner.
10. „auch für n weitere Netze“ zählt richtig und klappt auf.
11. „Wort vorschlagen“ öffnet das Modal, ohne JavaScript die Seite.
12. „Seite weitersagen“ teilt oder kopiert.
13. Footer auf `/spenden` ohne „Unterstütz dit Projekt“, zweispaltig; alle anderen Seiten unverändert.
14. Alle Grenzfälle aus I sind getestet.
15. Barrierefreiheit nach J, axe ohne Befund in hell und dunkel.
16. Alle Touch-Ziele mindestens 44px; bei 320px Breite kein seitliches Scrollen.
17. Payload-Felder nach K mit Migration; `donationHighlights` noch vorhanden und unter „Pending contract“ vermerkt.
18. SEO und Tracking nach K; „werbefrei“, „keene Werbung“ und „keene Tracker“ kommen auf der Seite nicht mehr vor.
19. `_donation-page.scss` und `_donation-wallets.scss` sind auf `mx.component` umgestellt und aus `stylelint.legacy-files.mjs` entfernt.
20. Sichtprüfung hell und dunkel bei 390 und 1280px gegen `assets/`.

## N. Dateien

| Datei | Inhalt |
|---|---|
| `assets/UnterstuetzenV1DesktopDark.png` | Desktop, dunkel, 4 € gewählt |
| `assets/UnterstuetzenV1KryptoDesktopLight.png` | Desktop, hell: 20 €, Netze offen, Adresse kopiert, QR-Code offen, Frage offen |
| `assets/UnterstuetzenV1MobileLight.png` | Mobil, hell |
| `assets/UnterstuetzenV1KryptoMobileDark.png` | Mobil, dunkel: 20 €, Adresse kopiert |
| `bilder/leierkasten-hoch.png`, `bilder/leierkasten-quer.png` | Originalbilder zum Hochladen in Payload (1122 × 1402 und 1731 × 909) |
| `design/UnterstuetzenV1.dc.html` | Komponente mit allen CSS-Werten |
| `design/FooterV21.dc.html` | Footer mit der Option `spende` |

Im Repo betroffen: `website/src/pages/spenden.astro`, `components/DonationWallets.vue`, `components/footer/SiteFooter.astro`, `layouts/Layout.astro`, `services/wakapiStats.ts`, `services/payload/site.ts`, `payload/src/globals/Company.ts` (samt Migration und Seed), `docs/claude/website-tracking.md` und die Tests `DonationWallets.test.ts`, `SiteFooter.test.ts`, `wakapiStats.test.ts`, `spenden.spec.ts`, `global-footer.spec.ts`.
