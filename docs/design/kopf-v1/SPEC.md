# Handoff Spec: Header und Hauptmenü v1

Stand 22. Dezember 2026. Canvas „Berliner Schnauze · aktuell“, Seite „Header und Menü v1“. Abgeglichen mit dem Repo, Commit `b697f2d` (v7.6.0), und mit dem Global `navigation` in Payload.

Betroffen: Header und Hauptmenü auf allen Seiten. Schnellsuche-Dialog, Footer und Adressen bleiben.

**Leitlinie:** Der Header tritt zurück, das Menü liest sich wie eine Wörterbuchseite: links das Stichwort, daneben die Erklärung, oben das Alphabet.

**Das Logo wird später gestaltet.** Bis dahin steht nur der Schriftzug. `KopfV1.dc.html` enthält noch Logo-Varianten (`logo="a"` bis `"d"`, `"heute"`): nicht übernehmen, es gilt `logo="schrift"`.

## Inhalt
- A. Regeln
- B. Tokens
- C. Header
- D. Menü
- E. Inhalte aus dem CMS
- F. Verhalten beim Scrollen
- G. Öffnen und Schließen
- H. Barrierefreiheit
- I. Technik
- J. Sonderfälle
- K. Entscheidungen
- L. Abnahme-Checkliste
- M. Dateien

---

## A. Regeln

- „du“ immer klein, Ich-Form, nie „wir/uns/unser“. Keine Emojis, keine Gedankenstriche, kein `᛫`.
- Radius 4 für Flächen und Knöpfe, 3 für „Neu“ und Buchstaben. Keine Pillenform.
- Orange nur als Linie der aktuellen Seite, Fläche von „Neu“, Hover-Unterstreichung und Fokus. **Im Header und Menü gibt es keinen orangen Knopf**, der gehört der Seite.
- Klickbares mindestens 44px (`var(--size-tap-target)`). Ausnahme: Buchstaben am Desktop 36 × 44px.
- Umbrüche: Symbole statt Text unter 808px (`word`). Direktlinks und Erklärung neben dem Stichwort ab 61.5rem Containerbreite, wie heute in `_menu-nav.scss`.

## B. Tokens

| Teil | Mockup hell / dunkel | Token |
|---|---|---|
| Grund von Header und Menü | `#efe6db` / `#1b2127` | `--color-warm-ground` |
| Suchfeld, „Wort vorschlagen“ | `#fff` / `#2e363f` | `--color-warm-sheet` |
| Erklärungen, „Aussehen“, „Wort suchen“ | `#4a545e` / `#a8b2bc` | `--color-warm-muted` |
| Schriftzug, Stichwörter, Links, Rahmen der Knöpfe | | `--color-text-strong` |
| Linien | | `--color-border-card` |
| Aktuelle Seite, Fläche von „Neu“ hell | `#b23b27` / helleres Orange | `--color-accent-solid`, dunkel eine Stufe heller |
| „Neu“ dunkel | Fläche `#f0ac85`, Text `#1b2127` | `--color-orange-300` über ein Komponenten-Custom-Property, Text `--color-warm-ground` |
| Offener Menü-Knopf, gewähltes Aussehen, Buchstabe bei Hover | Textfarbe als Fläche, Grund als Text | `--color-text-strong` / `--color-warm-ground` |
| Fokusring | | `--color-focus-ring`, 2px, Abstand 2px |
| Abdunklung hinter dem Menü | `rgb(20 25 30 / 45%)` | `--color-warm-scrim` oder `--color-surface-scrim`, was näher liegt |

Neue Tokens sind nicht vorgesehen. Der Schatten `--shadow-paper-lift` unter dem Header entfällt, dafür 1px Linie. Passend dazu `theme-color` in `BaseHead.astro`: hell `#efe6db`, dunkel `#1b2127` (heute `#fad0b0` und `#2b333b`).

## C. Header

Höhe 68px, unter 808px 56px, dazu 1px Linie unten.

| Teil | ab 61.5rem | 808px bis 61.5rem | unter 808px |
|---|---|---|---|
| Schriftzug „Berliner Schnauze“ | Fira 800, 34px | 34px | 29px |
| Wort-Index, Themen, Magazin, Spiel | ja, 17px | nein | nein |
| Suche | Knopf „Wort suchen“ mit `/`, 190 × 44px | ebenso | Symbol, 46 × 46px |
| Menü | Knopf „Menü“ mit Symbol, 44px hoch | ebenso | Symbol, 46 × 46px |

- **Schriftzug:** Text, kein Bild. Fira Sans Extra Condensed 800, Laufweite 0, Zeilenhöhe 1, kein Umbruch, keine Großbuchstaben. Der Name bleibt „Berliner Schnauze“, damit `getByRole("link", { name: "Berliner Schnauze" })` weiter greift.
- **Abstände:** Schriftzug zu Links 36px, Links je 13px Innenabstand und 4px dazwischen, Suche zu Menü 10px. Unter 808px links 16px, rechts 6px, damit die Symbole optisch auf dem Rand sitzen.
- **Breite:** Inhalt höchstens 1160px, mittig, seitlich `--page-gutter`. Heute sind es über `u-max-body-width` 1366px. Die Klasse selbst nicht ändern, sie gilt auch für den Seiteninhalt.
- **Aktuelle Seite:** 4px orange Linie auf der Unterkante des Headers, Text 700. Hover: Linie in Linienfarbe.
- **Gestrichelter Trenner** (`.divider`) und die gestrichelten Unterstreichungen entfallen.
- **Suche:** Auf der Startseite ausgeblendet wie heute (`hideTrigger`, `onIndex`). Sichtbarer Text „Wort suchen“, heutiges `aria-label="Suche aktivieren"` entfällt ab 808px. Unter 808px `aria-label="Wort suchen"`.
- **Menü-Knopf:** Rahmen in Textfarbe. Offen gefüllt, das Symbol wechselt zum X, der Text bleibt „Menü“. Unter 808px `aria-label="Menü"`.

## D. Menü

Fläche über die ganze Fensterbreite, direkt unter dem Header, Grund wie der Header, Linie und Schatten unten (`0 18px 30px rgb(0 0 0 / 16%)`). Kein Pfeil, keine Rundung. Inhalt auf derselben Breite wie der Header, Innenabstand 18px oben, 36px unten.

### D1. Alphabet
- A bis Z, Fira 800, 1,375rem, als `<a href="/wort?buchstabe=a">`, **Buchstabe klein** wie in `AlphabetRegister.vue`. Alle 26 fest, ohne Zahlen. Ä, Ö, Ü kommen nicht vor.
- **Desktop:** gleichmäßig über die ganze Breite.
- **Darunter:** waagerecht scrollbar, Buchstabe 46px (Tablet) oder 44px (Handy) breit. Am rechten Rand auf 30 % ausgeblendet, damit der nächste Buchstabe angeschnitten sichtbar bleibt. Scrollleiste aus.

### D2. Stichwörter
Liste mit 1px Linien oben, zwischen den Einträgen und unten.
- **Desktop:** Stichwort links, Erklärung rechts, zwei gleiche Spalten, Zeile mindestens 72px. Stichwort 2,125rem, Erklärung 1rem.
- **Tablet:** Erklärung unter dem Stichwort, 1,875rem. **Handy:** ebenso, 1,75rem und 0,9375rem.
- Der ganze Eintrag ist der Link. Hover und Fokus: Stichwort 2px gestrichelt unterstrichen in `--color-orange-500`. Aktuelle Seite: 3px durchgezogen in Akzentfarbe, darunter mit 7px Abstand die Erklärung.
- **„Neu“** hinter dem Stichwort, 0,9375rem, 600, Radius 3. Kommt weiter aus `NEW_PATHS`.

### D3. Rechte Spalte
Desktop 288px mit 64px Abstand, Tablet 230px mit 40px, Handy darunter. Reihenfolge:
1. **„Wort vorschlagen“**: Knopf mit Plus-Symbol, 48px hoch, volle Spaltenbreite, Rahmen in Textfarbe. Führt auf die Seite `/wort-vorschlagen`, nicht ins Modal. Dafür muss die Klasse `.c-main-menu` bleiben (`SITE_NAV` in `lib/vorschlag/triggers.ts`).
2. **Projekt unterstützen, Was ist neu?, Einstellungen**: Textlinks, je 46px hoch, Hover unterstrichen. Handy zweispaltig.
3. **„App installieren“**: gleiche Zeile wie ein Textlink, dahinter das Download-Symbol. Es bleibt ein `<button>`. Regeln in J.
4. **„Aussehen“**: drei gleich breite Felder „Hell“, „Dunkel“, „Gerät“, 44px hoch, Symbol davor (Tablet ohne Symbol). Das gewählte Feld ist gefüllt.

**Entfällt:** „Entdecken“, „Mitmachen“, „App“ als Überschriften, die Symbole vor den Einträgen (`ICONS`), die Kacheln, die Leiste mit „Mit der App bleibst Du immer informiert …“.

## E. Inhalte aus dem CMS

Die Einträge kommen weiter aus dem Global `navigation`, Feld `main`. Die Regel bleibt: **mit Beschreibung ist ein Stichwort, ohne Beschreibung ein Textlink.** Reihenfolge wie im CMS. `/wort-vorschlagen` wird am Pfad erkannt und zum Knopf.

Im CMS zu ändern, als Entwurf, Freigabe durch Felix:

| Reihenfolge | Titel | Link | Beschreibung | Heute |
|---|---|---|---|---|
| 1 | Wort-Index | `/wort` | Alle Berliner Wörter von A bis Z, mit Bedeutung | „Wort Index“, „Alle Wörter von A bis Z“ |
| 2 | Themen | `/themen` | Wörter nach Lebenslage sortiert, zum Stöbern | **fehlt** |
| 3 | Magazin | `/magazin` | Geschichten und Hintergründe zum Dialekt | „Jeschichten rund um Berlinerisch“ |
| 4 | Berliner oder nich? | `/games/berliner-oder-nicht` | Das Spiel: echt oder ausgedacht? | „nicht?“, „Teste Dein Berlinisch“ |
| 5 | Anki-Karteikarten | `/anki` | Berlinerisch lernen, Karte für Karte | gleich |
| 6 bis 9 | Wort vorschlagen, Projekt unterstützen, Was ist neu?, Einstellungen | | leer | gleich |

**Direktlinks im Header:** dieselbe Liste, gefiltert auf `/wort`, `/themen`, `/magazin`, `/games/berliner-oder-nicht`. Beim Spiel zeigt der Header kurz „Spiel“, am Pfad erkannt. Fehlt ein Eintrag im CMS, fehlt er auch im Header. Der Code darf also vor der CMS-Änderung live gehen, „Themen“ erscheint dann mit der Freigabe.

## F. Verhalten beim Scrollen

Runter blendet den Header aus, hoch holt ihn sofort zurück.
- Ausblenden erst unterhalb von 80px und nach mindestens 8px Bewegung in eine Richtung. Oberhalb von 80px ist er immer da. Negative Werte beim Überziehen auf iOS ignorieren.
- `translate` um die eigene Höhe, 220 ms, `cubic-bezier(.2,.8,.2,1)`. Bei `prefers-reduced-motion` ohne Übergang.
- **Er bleibt sichtbar**, solange das Menü offen ist, die Schnellsuche offen ist oder der Fokus im Header liegt. Kommt der Fokus per Tastatur hinein, erscheint er sofort.
- Nach einem Seitenwechsel ist er sichtbar (`astro:page-load`, der Header ist `transition:persist`).

**Klebende Leisten.** `--site-header-height` bleibt die echte Höhe und gilt weiter für Sprungziele (`scroll-margin`, `scroll-padding`). Neu ist `--site-header-offset`: gleich der Höhe, solange der Header sichtbar ist, sonst `0px`. `inset-block-start` klebender Teile nutzt den neuen Wert, mit demselben Übergang:

| Datei | Stelle |
|---|---|
| `objects/_themen.scss` | Buchstabenleiste (`.abc`), Buchstabe neben der Liste ab `word` |
| `objects/_magazin.scss` | `--_toc-top` |
| `components/_home-knowledge.scss` | `.side` |
| `components/_legal-pages.scss` | `.toc-mobile`, `.toc` |

`themaList.ts` rechnet den aktuellen Buchstaben aus der Kopfhöhe: dort ebenfalls den Versatz lesen. `_word-skeleton-layer.scss` liegt unter dem Header und braucht den Versatz im Moment des Klicks.

### F1. Wortseite
Heute setzt `_word-v18.scss` den Header dort auf `position: static`, und die klebenden Teile stehen fest oben. Die Ausnahme entfällt, die klebenden Teile rücken mit dem Header:

| Stelle | Heute | Neu |
|---|---|---|
| `_word-v18.scss`, `.toc` ab `word-page` (Tab-Leiste) | `0` | `var(--site-header-offset)` |
| `_word-v18.scss`, `.toc` ab `desktop` (Inhaltsverzeichnis) | `var(--space-4)` | Versatz plus `var(--space-4)` |
| `_word-section.scss`, klebender Abschnittskopf ab `desktop` | `var(--space-4)` | Versatz plus `var(--space-4)` |
| `WordToc.vue`, `measureTocTop` | liest den Abstand nur beim Laden und bei `resize` | auch, wenn der Header kommt oder geht. Sonst stimmt `--word-toc-top` nicht, und das Verzeichnis wird unten abgeschnitten |

- Der Header liegt über der Tab-Leiste (`--z-header` über `--z-sticky`), beide bewegen sich mit derselben Dauer und Kurve.
- Sprungziele auf der Wortseite brauchen oben Platz für Header und Tab-Leiste.
- Die untere Leiste auf dem Handy (`_word-mobile-bar.scss`) klebt unten und bleibt, wie sie ist.
- Die Kommentare zum statischen Header in `_word-v18.scss` und `WordToc.vue` anpassen, ebenso `.claude/rules/website-word-page.md`, falls es dort steht.

## G. Öffnen und Schließen

`DropdownPopover` mit `popover="auto"` kann schon Escape, Klick daneben, Fokus zurück zum Auslöser und nur ein offenes Popover. **Das bleibt.** Neu ist nur die Form in `theme="nav"`:
- Volle Breite, Oberkante an der Unterkante des Headers, kein Anker am Knopf, kein Pfeil, `offset` 0. Der E2E-Test auf `margin-top: 13px` fällt weg.
- Ab 808px Höhe nach Inhalt (etwa 480px), höchstens `100dvh` minus Kopfhöhe, darin scrollbar, `overscroll-behavior: contain`. Unter 808px füllt es immer den Rest des Bildschirms.
- `::backdrop` dunkelt die Seite ab 808px ab. Der Header bleibt hell und bedienbar: Das Popover liegt in der obersten Ebene, der Header nicht. Also den Backdrop erst unter dem Header beginnen lassen.
- Die Seite dahinter scrollt nicht, solange das Menü offen ist. Muster: `useScrollLock` in `QuickSearch.vue`. Kein Springen durch die Scrollleiste.
- Öffnen klappt von oben auf (`clip-path`, 220 ms). Schließen blendet in 150 ms aus, passend zum Timeout in `DropdownPopover`. Das gestaffelte Hereingleiten mit Unschärfe entfällt.
- Ein Klick auf einen Link schließt das Menü, auch wenn er auf dieselbe Seite führt (Buchstabe auf `/wort`). `/`, Strg+K und der Suchknopf schließen das Menü und öffnen die Suche.

## H. Barrierefreiheit

- `<nav aria-label="Hauptnavigation">` für die Direktlinks, `<nav aria-label="Hauptmenü">` für das Menü. Das Alphabet ist eine Liste mit `aria-label="Wort-Index, Anfangsbuchstabe"`.
- Aktuelle Seite: `aria-current="page"` nur bei exakt gleicher Adresse, auf Unterseiten `aria-current="true"`. Beides sieht gleich aus. Beispiel: `/wort/schrippe` markiert „Wort-Index“, `/games/berliner-oder-nicht/rangliste` markiert „Spiel“. `/wort-vorschlagen` markiert nicht „Wort-Index“.
- Menü-Einträge: Die Panel-Inhalte entstehen erst beim Öffnen, die Markierung also dann aus `location.pathname` setzen.
- Tab-Reihenfolge: Schriftzug, Direktlinks, Suche, Menü, dann im offenen Menü Alphabet, Stichwörter, rechte Spalte. Damit niemand 26 Buchstaben durchlaufen muss: Das Alphabet ist **eine** Tab-Station, Pfeil links und rechts, Pos1 und Ende bewegen darin. Der Buchstabe mit Fokus wird in Sicht gescrollt.
- „Aussehen“ ist ein `fieldset` mit `legend`, drei native Radios. Das dritte heißt „Gerät“, dazu `title="Wie mein Gerät"`.
- Kontrast gemessen am Desktop-Menü: schwächster Wert 5,69 : 1 („Wort suchen“ dunkel), hell 5,92 : 1 („Neu“).
- Bei 200 % Zoom und bei 320px kein waagerechtes Scrollen der Seite, nur das Alphabet scrollt in sich.

## I. Technik

- **Schrift:** Der Schriftzug ist jetzt auf jeder Seite im ersten Bild. Der Preload von Fira 800 in `BaseHead.astro` steht auf `fetchpriority='low'` und wird normal. Der Preload von `--font-berliner` lohnt nur noch, wo Fraktur im ersten Bild steht: prüfen, sonst entfernen. Ersatzschrift mit angepasster Breite, damit der Header beim Schriftwechsel nicht springt.
- **Höhe:** `--site-header-height` startet in `_global.scss` bei 60px. Neuer Startwert 57px, ab `word` 69px, sonst springt die Seite beim Laden.
- **Buchstaben im Alphabet** sind normale Links. `/wort?buchstabe=…` ist schon vorhanden, nichts Neues am Index.
- **Matomo:** Namen bleiben: „Main Menu“, „Navigation“, `source="Main Menu"` bei „Color Mode“ mit den Werten „Light Mode“, „Dark Mode“, „System“, „PWA Install Prompt“.
- **`ColorModePicker`** wird nur noch im Menü benutzt, die Einstellungen haben `AppSettingsTheme.vue`. Sichtbarer Text statt nur Symbol. Der E2E-Test greift über `getByTitle("Dunkel")` und den Radio-Namen: beides erhalten.
- Komponenten mit `mx.component`, nur semantische Tokens, neue Teile im Layer `components`. `ColorModePicker` liegt noch im Layer `legacy` und zieht dabei um.

## J. Sonderfälle

| Fall | Verhalten |
|---|---|
| App schon installiert | „App installieren“ fehlt |
| Browser kann nicht installieren (`$showInstallButton` falsch) | „App installieren“ fehlt ebenfalls, statt gesperrt mit Hinweis. Die Einstellungen erklären den Weg |
| CMS liefert keine Einträge | Header mit Schriftzug, Suche und Menü. Im Menü Alphabet und Aussehen |
| Kein Eintrag mit Beschreibung | Liste und ihre Linien entfallen |
| Neuer Eintrag im CMS | Erscheint ohne Codeänderung, mit Beschreibung als Stichwort |
| Langer Titel | Stichwort bricht um, „Neu“ bleibt am letzten Wort |
| Offline | Menü bleibt bedienbar |
| Ohne JavaScript | Direktlinks und Footer führen überall hin, wie heute |
| Fenster wird bei offenem Menü breiter oder schmaler | Menü bleibt offen und ordnet sich um |

## K. Entscheidungen

Von Felix am 22. Dezember 2026 entschieden, offen ist nichts mehr.

1. **Wortseite:** Der Header verhält sich dort wie überall und kommt beim Hochscrollen zurück. Umsetzung in F1.
2. **Breite:** Inhalt von Header und Menü höchstens 1160px. Seiten, die noch bis 1366px gehen, beginnen vorerst links vom Schriftzug.
3. **„App installieren“** fehlt, wenn der Browser es nicht kann oder die App schon installiert ist.

## L. Abnahme-Checkliste

1. Schriftzug als Text in Fira 800, 34px und 29px, ohne Fraktur und ohne Zeichen.
2. Headerhöhe 68 und 56px plus Linie, Grund wie die Seite, kein Schatten.
3. Vier Direktlinks ab 61.5rem, darunter keine. „Spiel“ als Kurzname.
4. Orange Linie auf der aktuellen Seite, auch auf Unterseiten und nach Client-Navigation. `/wort-vorschlagen` markiert nichts im Header.
5. Suche als Feld ab 808px, darunter Symbol, auf der Startseite ausgeblendet.
6. Menü über die volle Breite, unter 808px bildschirmfüllend.
7. Alphabet führt auf `/wort?buchstabe=…` und schließt das Menü, auch auf `/wort`.
8. Alphabet ist eine Tab-Station mit Pfeiltasten.
9. Fünf Stichwörter mit Erklärung aus dem CMS, ein neuer Eintrag erscheint ohne Codeänderung.
10. „Wort vorschlagen“ als Knopf, führt auf die Seite, nicht ins Modal.
11. „App installieren“ nach J.
12. „Aussehen“ mit sichtbarem Text, Auswahl bleibt nach Neuladen.
13. Escape, Klick daneben, Klick auf „Menü“ und auf einen Link schließen. Nach Escape liegt der Fokus auf „Menü“.
14. Bei 1280 × 480 und bei 200 % Zoom ist das ganze Menü erreichbar, die Seite dahinter scrollt nicht.
15. Header verschwindet und kommt zurück nach F, bleibt bei offenem Menü und bei Fokus.
16. Klebende Teile aus F und F1 rücken mit, ohne Lücke und ohne Überdeckung. Auf `/wort/…` bei 390, 834 und 1280px geprüft, das Inhaltsverzeichnis ist in beiden Zuständen bis unten erreichbar.
17. Sprungziele auf `/wort/…`, `/themen/…`, Magazin und Rechtstexten landen nicht unter dem Header.
18. Kein Springen beim Schriftwechsel, beim Öffnen und beim ersten Laden (CLS auf Startseite und Wortseite nicht schlechter als vorher).
19. Reduzierte Bewegung: keine Übergänge.
20. axe ohne Befund im offenen und geschlossenen Zustand, hell und dunkel, bei 320, 390, 834 und 1280px kein waagerechtes Scrollen.

## M. Dateien

| Datei in `website/src` | Änderung |
|---|---|
| `components/header/MainHeader.astro` | Aufbau, Direktlinks, Markierung, Scrollverhalten, `--site-header-offset` |
| `components/header/MainMenu.vue` | Neuer Aufbau, `ICONS` und Gruppen raus, Alphabet dazu |
| `components/MainMenuButton.vue`, `components/search/QuickSearch.vue` | Form und Text der Auslöser |
| `components/DropdownPopover.vue`, `styles/components/_dropdown-popover.scss` | `theme="nav"` in voller Breite. Die anderen Themen unverändert |
| `components/ColorModePicker.vue`, `styles/components/_color-mode-picker.scss` | Sichtbarer Text, neuer Look |
| `components/InstallApp.vue` | Als Textzeile nutzbar, Footer und Einstellungen unverändert |
| `styles/layouts/_header.scss`, `styles/components/_menu-nav.scss`, `_main-menu.scss`, `_header-control.scss`, `_searchbar.scss` | Neu oder angepasst, Unbenutztes löschen |
| `components/BaseHead.astro`, `styles/base/_global.scss` | Preload, `theme-color`, Startwert der Höhe |
| Dateien aus den Tabellen in F und F1, `components/themen/themaList.ts` | Neuer Versatz |
| `tests/unit/components/word/WordToc.test.ts` | Erwartete Werte von `--word-toc-top` mit sichtbarem und verstecktem Header |
| `tests/e2e/global-header.spec.ts`, `quick-search.spec.ts`, `index.spec.ts` | Titel „Wort-Index“, „nich?“, neuer Abstand, neue Fälle |
| `tests/unit/components/header/MainMenu.test.ts`, `MainMenuButton.test.ts`, `ColorModePicker.test.ts` | An den neuen Aufbau anpassen |

Die Bilder aus `assets/` liegen nicht im Repo (Handoff-Zip): Header und offenes Menü für Desktop hell und dunkel, Tablet hell, Handy hell und dunkel. Das Scrollverhalten zeigt `design/KopfV1Scrollen.dc.html`.
