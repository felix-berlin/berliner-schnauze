# Handoff Spec: Einstellungen v1 (`/settings`, `/settings/cache`)

Stand 22. Dezember 2026. Canvas „Berliner Schnauze · aktuell“, Seite „Einstellungen v1 · und Offline-Daten“. Abgeglichen mit dem Repo, Commit `0011f01`.

Ersetzt Layout und Texte beider Seiten. Adressen und `noindex` bleiben.

**Leitlinie:** Beide Seiten sagen in normalen Worten, was dieser Browser speichert, und jede Aktion tut genau das, was draufsteht.

## Inhalt
- A. Regeln
- B. Tokens
- C. Aufbau
- D. Einstellungen: Abschnitte
- E. Name und E-Mail
- F. Benachrichtigungen
- G. Offline-Daten
- H. Zustände, Fehler, Toasts
- I. Barrierefreiheit
- J. Befunde im Code
- K. Offene Punkte
- L. Abnahme-Checkliste
- M. Dateien

---

## A. Regeln

- „du“ immer klein. Ich-Form, nie „wir/uns/unser“. Keine Emojis, keine Gedankenstriche, kein `᛫`, auch keine Zeichen wie `●`, `○`, `✓` als Icon.
- Erklärungen sind klares Hochdeutsch. Berlinern dürfen nur Toast-Titel.
- **Größen, Anzahlen und Zeiten immer messen**, nie fest eintragen. Alle Zahlen im Entwurf sind Beispielwerte, ebenso „Kim Beispiel, kim@example.org“.
- Name, E-Mail und Suchbegriffe erscheinen nur auf dem Gerät. Sie gehen in kein Matomo-Ereignis, kein Log, keine Fehlermeldung.
- Orange als Fläche nur beim Knopf „Speichern“. Löschen ist nie orange oder rot.
- Klickbares mindestens 44px hoch (`var(--size-tap-target)`), ausgenommen Links im Fließtext. Radius 4. Pillenform nur bei Schaltern.
- Umbruch: unter 808 mobil, ab 808 Desktop, per Container-Abfrage.

## B. Tokens

Die Farben im Mockup sind Rohwerte. Im Code nur semantische Tokens:

| Teil | Mockup hell / dunkel | Token |
|---|---|---|
| Seitengrund mit Punkten | `#efe6db` / `#1b2127` | `--color-surface-ground`, `o-dot-ground` |
| Fläche „Das geht ohne Netz“, Hinweise | | `--color-warm-sheet` |
| Nebentext | `#4a545e` / `#a8b2bc` | `--color-warm-muted` |
| Titel, Fließtext | | `--color-text-strong`, `--color-text-body` |
| Linien und Ränder | | `--color-border-card` |
| Balkengrund | Textfarbe 10 % | `--color-surface-tint` |
| Balken, Auswahlrahmen, Schalter an | Textfarbe | `--color-text-strong` |
| Dateiliste | `#f6efe6` / `#252c33` | wie die ruhige Fläche auf `/anki` (`--well`) |
| Fehler am Feld | `#c62828` / `#ff6b6b` | wie im Vorschlagsformular |
| Häkchen | `#2e7d4f` / `#6cc08b` | vorhandenes Erfolgs-Token |

Neue Tokens sind nicht vorgesehen. **Ausnahme:** Die drei Vorschauseiten bei „Aussehen“ zeigen immer beide Themes zugleich, dafür die Werte beider Themes holen statt des aktuellen. Fehlt dafür ein Weg, vorschlagen und freigeben lassen.

**Vorhandene Bausteine nutzen:** `c-switch` (`data-size="lg"`), `c-button` (`outline`, `primary`), `c-textlink`, `VorschlagField`, `BaseAccordion`, `VList`, `createToastNotify`. Nichts davon neu bauen.

## C. Aufbau

Inhaltsbreite höchstens 1120px, Seitenrand mobil 16px.

**Einstellungen:** Abschnitte untereinander, je 1px Linie oben.

| | Desktop | Mobil |
|---|---|---|
| Raster je Abschnitt | `260px \| 1fr`, Abstand 64px, H2 links | eine Spalte, H2 14px über dem Inhalt |
| Innenabstand | 36px oben und unten | 28px |
| Erste Linie nach dem Kopf | 40px | 28px |
| H2 | Fira 800, 1,75rem, Zeilenhöhe 1,1 | 1,5rem |

**Zeile:** Raster `1fr | auto`, Abstand 24px, 14px oben und unten, Linie dazwischen, nach der letzten keine. Titel 700, darunter Text 0,9375rem in Nebentext, höchstens 38em. Schalter und Aktionen immer rechts.

**Kopf**
| | `/settings` | `/settings/cache` |
|---|---|---|
| Brotkrumen | Start / Einstellungen | Start / Einstellungen / Offline-Daten |
| H1 | Einstellungen | Offline-Daten |
| Satz | „Gilt für diesen Browser auf diesem Gerät. Ein Konto brauchst du nicht.“ | „Damit du auch im Funkloch nachschlagen kannst, legt dein Browser Teile der Seite auf diesem Gerät ab.“ |

`<title>` der zweiten Seite: „Offline-Daten“ statt „Offline-Cache“, sonst nach dem Muster der Seite. Die zweite Brotkrume darf nicht als „Cache“ aus der Adresse kommen.

Kopf und Satz rendert der Server, der Rest bleibt `client:only`. Dazu `<noscript>`: „Zum Ändern braucht diese Seite JavaScript.“ Platz für die Insel reservieren, damit der Footer nicht springt.

## D. Einstellungen: Abschnitte

Reihenfolge: Aussehen, Benachrichtigungen (F), App und offline, Besuche zählen, Was dieser Browser sich merkt.

### D1. Aussehen
Drei kleine Seiten als Radios: „Hell“, „Dunkel“, „Wie mein Gerät“. Raster 3 Spalten, Abstand 20px / mobil 10px. Vorschau 136px / mobil 112px hoch, Rand 1px, `aria-hidden`: Kopfleiste, das Wort „Stulle“, zwei Textzeilen, ein Knopf. „Wie mein Gerät“ zeigt beide, diagonal geteilt. Auswahl: 3px Rahmen mit 2px Abstand, Radio-Punkt gefüllt, Name fett.

Speichert wie bisher über `setDarkMode` (`false`, `true`, `null`) mit dem Ereignis „Color Mode“. Im Menü bleibt `ColorModePicker` unverändert; die Vorschau ist eine Variante davon oder eine eigene Komponente am selben Store.

### D2. App und offline
| Fall | Zeile |
|---|---|
| Browser bietet Installation an (`$showInstallButton`) | „Als App installieren“, „Die Schnauze bekommt ein eigenes Symbol auf deinem Gerät. Ganz ohne Store.“, Knopf „Installieren“ |
| Läuft als App (`$isPwaInstalled`) | „Als App installiert“, „Du nutzt gerade die App.“, kein Knopf |
| Weder noch | Zeile entfällt |

Darunter immer die Zeile „Offline-Daten“, als Ganzes ein Link auf `/settings/cache`, Pfeil rechts: „Was auf diesem Gerät liegt und was ohne Netz geht. Zurzeit 12,3 MB.“ Der letzte Satz erscheint erst, wenn gemessen ist, und entfällt bei Fehlern.

### D3. Besuche zählen
Eine Zeile mit Schalter „Meinen Besuch mitzählen“.
- An: „An. Schalte es hier aus, wenn du nicht mitgezählt werden willst.“
- Aus: „Aus. Dein Besuch wird nicht gezählt.“
- Immer darunter: „Ohne Cookies, auf meinem eigenen Server. Mehr dazu im Datenschutz.“ Link auf `/datenschutz`.
- Browser speichert nicht: vorhandener Text aus `matomoOptOut.ts`, Schalter springt zurück.

Dieselbe Logik wie auf `/datenschutz`: `isTracked` und `setTracked` aus `utils/matomoOptOut.ts` (Letzteres exportieren). Den dortigen Schalter nicht verändern. Hinweis zum Text: siehe K4.

### D4. Was dieser Browser sich merkt
Es erscheinen nur Zeilen, zu denen etwas gespeichert ist. Ausnahme ist „Name und E-Mail“, die Zeile steht immer da (E).

| Zeile | Text | Speicher | Löschen heißt |
|---|---|---|---|
| Suchverlauf | „Deine letzten Suchen: jieper, molle, kieken und 5 weitere“ | `schnellsuche-verlauf` | `useSearchHistory().clear()` |
| Spielstand | „Bestwert, Statistik und Name aus „Berliner oder nich?“. Die Rangliste bleibt.“ | `bonStats:*` | alle Felder von `$bonStats` auf Anfang |
| Name und E-Mail | siehe E | `vorschlag:profile` | `forgetProfile()` |
| Angaben zu Wörtern | „Bezirk, Herkunft und Altersgruppe aus den Umfragen“ | `bs-word-feedback-profile`, `bs-word-feedback-remember` | `setRemember(false)` und `$profile` leeren |

- Suchverlauf: höchstens drei Begriffe, dann „und n weitere“; bei genau einem „und 1 weitere“; bei bis zu drei ohne Zusatz. Lange Begriffe umbrechen.
- Spielstand gilt als vorhanden, sobald `totalGamesPlayed > 0`, `highScore > 0` oder ein Name da ist.
- „Löschen“ wirkt sofort, ohne Rückfrage, mit Toast und „Rückgängig“ (H).
- „Alles davon löschen“ (Outline-Knopf, 24px darunter, mobil volle Breite) löscht alle vier, auch Name und E-Mail. Entfällt, wenn nichts da ist.
- Nichts da: unter der Zeile „Name und E-Mail“ steht „Sonst ist hier gerade nichts gemerkt. Dein Suchverlauf oder dein Spielstand erscheint, sobald es ihn gibt.“
- Rückgängig stellt genau den vorherigen Wert wieder her, bei den Angaben zu Wörtern auch die Zustimmung zum Merken. Der alte Wert liegt nur im Arbeitsspeicher.
- Änderungen in einem anderen Tab: beim Ereignis `storage` und bei `pageshow` neu lesen.

## E. Name und E-Mail

| Zustand | Inhalt | Aktionen |
|---|---|---|
| Gemerkt | „Kim Beispiel, kim@example.org“ (Textfarbe strong), darunter „Für deine Wortvorschläge“. Fehlt eins, steht nur das andere, ohne Komma. | „Ändern“, „Löschen“ |
| Nichts eingetragen | „Einmal eintragen, dann musst du es bei Wortvorschlägen nicht jedes Mal tippen.“ | „Eintragen“ |
| Offen | zwei Felder, Hinweis, Knöpfe | „Speichern“ (primary), „Abbrechen“ (Textlink) |

Mobil stehen die Aktionen unter dem Text, 18px Abstand zueinander.

**Formular in der Zeile:** Titel „Name und E-Mail“, dann „Name optional“ und „E-Mail optional“ nebeneinander (20px Abstand), mobil untereinander. Felder 48px hoch, `autocomplete="name"` und `"email"`, Längen `SUGGESTER_NAME_MAX` und `SUGGESTER_MAIL_MAX`. Darunter: „Steht beim nächsten Wortvorschlag schon im Formular. Was du bereits abgeschickt hast, ändert sich dadurch nicht.“

| Auslöser | Verhalten |
|---|---|
| Ändern, Eintragen | Felder öffnen sich, Fokus ins Feld Name |
| Speichern, Enter | Werte ohne Leerzeichen am Rand über `saveProfile` sichern, Zeile schließen, Toast, Fokus auf „Ändern“ |
| E-Mail unvollständig | „Die E-Mail-Adresse sieht nicht vollständig aus.“ (`MESSAGES.email`), Zeile bleibt offen, Fokus ins Feld. Danach live prüfen, der Fehler verschwindet beim Berichtigen |
| Beide Felder leer gespeichert | wie Löschen, mit „Rückgängig“ |
| Abbrechen, Escape | Zeile schließt ohne Speichern, Fokus auf „Ändern“ oder „Eintragen“ |

Dieselbe Prüfung wie im Vorschlagsformular benutzen (`lib/vorschlag/form.ts`), keine zweite Regel. Das Formular verändert nur diesen Browser und sendet nichts. Der Klick auf „Speichern“ ist die Zustimmung zum Merken, ein eigener Haken entfällt.

## F. Benachrichtigungen

**Heute verschickt nichts im Repo Push-Nachrichten.** Deshalb eine Liste der freigeschalteten Arten an einer Stelle im Code, zum Start leer. **Ist sie leer, wird der ganze Abschnitt nicht gerendert.** Eine Art kommt erst hinein, wenn sie wirklich verschickt wird.

| Art | Text |
|---|---|
| Wort des Tages | „Jeden Tag ein Berliner Wort mit Bedeutung“, an: Auswahl „Uhrzeit“ 8, 12, 18 Uhr |
| Deine Beiträge | „Wenn dein Vorschlag im Wörterbuch steht oder jemand auf deine Jeschichte antwortet“ |
| Neues im Magazin | „Wenn ein Beitrag erscheint, höchstens ein paar Mal im Monat“ |

| Zustand | Anzeige |
|---|---|
| Noch nicht gefragt | Schalter aus, darunter „Beim ersten Mal fragt dich dein Browser, ob er dir etwas schicken darf.“ |
| Erlaubt | Schalter je Art |
| Blockiert | nur Hinweis mit Warnsymbol: „Dein Browser blockiert Benachrichtigungen“, „Klick auf das Symbol links neben der Adresse, erlaube Benachrichtigungen und lade die Seite neu.“ |
| iPhone, iPad ohne App | nur Hinweis mit Info-Symbol: „Dafür brauchst du die App“, „Auf iPhone und iPad gehen Benachrichtigungen erst, wenn die Schnauze auf dem Home-Bildschirm liegt: in Safari auf „Teilen“, dann „Zum Home-Bildschirm“.“ |
| Kann der Browser nicht | „Dieser Browser kann das nicht.“, „Nachschlagen klappt trotzdem.“ |

- Beide Hinweise enden mit „Danach kannst du hier einschalten: …“ und nennen nur freigeschaltete Arten. Keine gesperrten Schalter zeigen.
- iPad mit Safari meldet sich als Mac, deshalb zusätzlich `maxTouchPoints > 1` prüfen.
- **Einschalten** ist ein Schritt: Erlaubnis holen, dann abonnieren (`requestNotificationPermission`, `subscribePush`). Lehnt jemand ab oder geht etwas schief, springt der Schalter zurück, vorhandener Fehler-Toast. Während es läuft, `aria-busy` und gesperrt.
- **Ausschalten** wirkt sofort. Mit der letzten Art endet auch das Abo (`unsubscribePush`). Der Knopf „Benachrichtigungen deaktivieren“, der heute nur einen Hinweis aufklappt, entfällt.
- Wo Auswahl und Uhrzeit auf dem Server landen, gehört zum späteren Auftrag für das Verschicken (K2). Hier keine Schnittstelle erfinden.

## G. Offline-Daten

### G1. „Das geht ohne Netz“
Fläche mit Rand, Innenabstand 24px 28px 26px / mobil 18px 16px 20px. Rechts oben mit WLAN-Icon „Du bist online“ oder „Du bist gerade offline“ (`onlineStatus`). Drei Punkte nebeneinander, mobil untereinander, je Häkchen oder Strich.

| Punkt | Geht | Geht nicht |
|---|---|---|
| Schnell nach Wörtern suchen | „Die ganze Wortliste ist da.“ | „Die Wortliste ist noch nicht geladen.“ |
| 23 Seiten lesen / Seiten lesen | „Alles, was du in den letzten 24 Stunden geöffnet hast.“ | „Noch keine Seite gespeichert.“ |
| Wort des Tages | „Stand von heute“ | „Noch nicht geladen.“ |

**„Geht“ heißt: vorhanden und noch gültig.** Workbox gibt Einträge, die älter sind als `maxAgeSeconds`, offline nicht mehr heraus, auch wenn sie noch im Speicher liegen. Gültigkeit aus dem `Date`-Header und den Fristen in `astro.config.mjs` berechnen (Seiten 24 Stunden, Wortliste und Wort des Tages heute 3 Stunden), die Fristen aus einer gemeinsamen Konstante. Abgelaufene Einträge zählen nicht. Ohne aktiven Service Worker geht keiner der Punkte. „Schnell nach Wörtern suchen“ setzt außerdem voraus, dass die App-Dateien da sind. Siehe K1.

### G2. „Was gespeichert ist“
Rechts neben der H2 die Summe, mobil darunter. Je Speicher ein Aufklapper, nach Größe sortiert, „App-Dateien“ immer zuerst. Kopfzeile Desktop: Pfeil 20px, Titel mit Text `1fr`, Balken 150 × 8px (Anteil am größten), Größe mit Anzahl 92px, Aktion 64px. Mobil: Titel und Aktion, darunter Balken, darunter Größe und Anzahl in einer Zeile, ohne Pfeil.

| Name | Speicher | Text | Zählwort |
|---|---|---|---|
| App-Dateien | `workbox-precache*` | „Schriften, Gestaltung und alles, was die Seite zum Laufen braucht“ | Dateien |
| Bilder | `imagor-images` | „Illustrationen und Fotos, die du schon gesehen hast“ | Bilder |
| Suche | `api-search-index`, `api-search-meta` | „Die Wortliste für die Schnellsuche“ | Dateien |
| Besuchte Seiten | `pages` | „Höchstens 50, jede bleibt bis zu einem Tag“ | Seiten |
| Kalle | `kalle-moods` | „Die Posen vom Bären“ | Dateien |
| Wort des Tages | `api-word-of-the-day` | „Der letzte Stand“ | Dateien |
| Sonstiges | alles Unbekannte | „Reste, die keinem Bereich zugeordnet sind“ | Dateien |

Einzahl beachten („1 Datei“). Leere Speicher nicht zeigen. Aufgeklappt: Liste wie heute (`formatUrl`, Größe, Alter), höchstens 216px hoch, scrollt in sich und ist per Tastatur erreichbar.

**Größe der Bilder:** Die Bilder kommen von einem anderen Host und werden ohne `crossorigin` geladen. Solche Antworten sind für die Seite undurchsichtig, ihre Größe misst `blob()` als 0. Ist die Größe nicht messbar: nur die Anzahl zeigen, kein Balken, nicht „0 B“. Die Summe heißt dann „9,2 MB, ohne Bilder“. Siehe K3.

### G3. Aktionen
| Aktion | Verhalten |
|---|---|
| „Löschen“ je Zeile | sofort, ohne Rückfrage, Toast. Zeile verschwindet, Summe und G1 ziehen nach. Kein „Rückgängig“ |
| App-Dateien | **nicht löschbar.** Statt der Aktion steht „Bleibt“ in Nebentext |
| „Alles außer App-Dateien löschen“ (Textlink) | löscht alle übrigen Speicher, Toast. Entfällt, wenn nur App-Dateien da sind |
| „Alles neu laden“ (Outline-Knopf) | siehe unten. Daneben: „Hilft, wenn etwas veraltet aussieht oder klemmt. Holt die App-Dateien frisch und lädt die Seite neu.“ |

Der Bestätigungsdialog und der Knopf „Aktualisieren“ entfallen. Die Anzeige liest nach jeder Aktion und beim Zurückkehren in den Tab selbst neu.

**„Alles neu laden“ holt wirklich neu.** Heute lädt „Re-sync“ nur die Seite neu. Ablauf:
1. Verbindung über `/ping` prüfen. Schlägt das fehl, nichts anfassen.
2. `registration.update()`. Wartet danach eine neue Version, über den vorhandenen Wechsel in `services/pwa.ts` gehen, der lädt selbst neu.
3. Sonst jede Datei der App-Dateien mit `cache: "reload"` holen und nur bei Erfolg unter demselben Schlüssel ersetzen. Schlägt eine fehl, bleibt die alte Fassung.
4. Alle übrigen Speicher löschen, dann Seite neu laden.

Währenddessen: Knopf gesperrt, „Lädt neu …“, `aria-busy`. **Den Service Worker nicht abmelden und die App-Dateien nie vorab löschen.** Abmelden beendet auch das Push-Abo, und bei einem Abbruch ginge offline nichts mehr.

### G4. Ohne Verbindung
Alle Aktionen gesperrt, daneben: „Löschen und neu laden geht erst wieder mit Verbindung. Sonst hättest du jetzt gar nichts mehr.“ Aufklapper bleiben bedienbar. Kommt die Verbindung zurück, wird alles ohne Neuladen frei.

### G5. Technische Details
Aufklapper, zu. Service Worker (Status, Adresse), App (Installiert, Nicht installiert), Vom Browser belegt („14,1 MB von rund 2 GB“), Nach Dateityp. Ersetzt `PwaCacheStats`, `PwaCacheTypeBar` und `PwaCacheInfoGrid`. Nicht Messbares weglassen.

## H. Zustände, Fehler, Toasts

| Auslöser | Art | Titel | Aktion |
|---|---|---|---|
| Zeile gelöscht (D4) | Erledigt | „Suchverlauf jelöscht“, sonst Name der Zeile | „Rückgängig“, bleibt bis geschlossen |
| Alles gelöscht (D4) | Erledigt | „Alles davon jelöscht“ | „Rückgängig“ |
| Name und E-Mail gespeichert | Erledigt | „Name und E-Mail jespeichert“ | |
| Speicher gelöscht (G3) | Erledigt | „Bilder jelöscht, 3,1 MB frei“, ohne messbare Größe „Bilder jelöscht“ | |
| Alles übrige gelöscht (G3) | Erledigt | „Alles andere jelöscht, 7,5 MB frei“ | |
| Löschen oder neu laden schlägt fehl | Fehler | „Hat nich jeklappt“, Text „Versuch es noch einmal.“ | |

Toasts über `createToastNotify`. D4 und E nutzen dieselbe `id`, damit der neue den alten ersetzt; ein ersetztes „Rückgängig“ ist damit verfallen.

| Fall | Verhalten |
|---|---|
| Lädt noch (G2) | Platzhalterzeilen, `aria-busy` |
| Noch nichts gespeichert | G1 mit Strichen, H2 „Noch nichts gespeichert“, „Schau dir ein paar Wörter an, dann füllt sich der Speicher von selbst.“, Knopf „Zum Wörterbuch“ auf `/wort` |
| Browser ohne Cache API | statt G1 und G2: „Dieser Browser kann nichts für unterwegs speichern. Nachschlagen klappt trotzdem.“ |
| Lesen fehlgeschlagen | „Das konnte gerade nicht gelesen werden. Lade die Seite neu.“ |
| Browser sperrt `localStorage` | D4 zeigt nur „Gerade kann dieser Browser nichts speichern.“, ohne „Eintragen“. `safeSet` schweigt, deshalb nach dem Schreiben zurücklesen, bevor „jespeichert“ erscheint |
| Sehr lange Namen, Adressen, Suchbegriffe | umbrechen (`overflow-wrap: anywhere`), nicht abschneiden |
| 320px Breite | kein seitliches Scrollen |

**Bewegung:** Nur Aufklapper und Schalter, 200ms, mit `butler-mx.feature("motion")`. Zeilen verschwinden ohne Animation.

## I. Barrierefreiheit

- Eine H1, je Abschnitt eine H2 mit `aria-labelledby`. Listen mit `list-style: none` brauchen `role="list"`.
- Radios in `<fieldset>` mit unsichtbarer `<legend>`. Pfeiltasten wechseln.
- Schalter als Checkbox mit `role="switch"`. Titel und Text daneben sind ein `<label>`, die ganze Zeile links ist anklickbar. „Uhrzeit“ und der Link „Datenschutz“ liegen außerhalb des Labels. Zugänglicher Name ist nur der Titel, der Text kommt über `aria-describedby`.
- „Löschen“ und „Ändern“ haben eigene Namen: „Suchverlauf löschen“, „Name und E-Mail ändern“.
- **Fokus nach dem Löschen:** auf die nächste „Löschen“-Aktion, sonst auf die H2 (`tabindex="-1"`). Nach „Rückgängig“ auf die wiederhergestellte Zeile.
- Fehler am Feld: `aria-invalid`, `aria-describedby`, `role="alert"`.
- Balken sind `aria-hidden`, die Größe steht als Text daneben. Dasselbe gilt für Häkchen und Striche in G1, dort zusätzlich unsichtbar „Geht:“ oder „Geht nicht:“.
- Gemessene Kontraste, jeweils der niedrigste: hell 4,55 (Fehlertext), 5,9 („Speichern“), 6,25 (Nebentext) zu 1; dunkel 5,69 zu 1 (Nebentext auf der Fläche). Nicht gemessen: das Formular „Name und E-Mail“ im Dunkeln. Bei den Schaltern hat auch „aus“ einen sichtbaren Rand.

## J. Befunde im Code

1. `reSync` lädt nur die Seite neu und holt nichts frisch (G3).
2. `clearAll` und `clearBucket` löschen heute auch die App-Dateien.
3. „Benachrichtigungen deaktivieren“ schaltet nichts aus (F).
4. Wortliste und Wort des Tages gelten nur 3 Stunden. Danach findet die Schnellsuche offline nichts, obwohl die Liste noch gespeichert ist (G1, K1). Nachgelesen in `workbox-expiration`, `cachedResponseWillBeUsed`; im Projekt mit einem Test bestätigen.
5. Bilder werden vermutlich mit Größe 0 gemessen (G2, K3). Aus dem Code abgeleitet, nicht ausprobiert.
6. `$isPwaInstalled` wird erst gesetzt, wenn jemand `$installPrompt` abonniert. Prüfen, ob das auf beiden Seiten geschieht, sonst steht dort fälschlich „nicht installiert“.
7. Der Spielname kommt nach dem Löschen zurück: `BonIntro.vue` holt ihn beim nächsten Öffnen des Spiels vom Server. Der Satz „Die Rangliste bleibt.“ deckt das nur halb ab (K5).
8. `/settings` und `/settings/cache` sind ohne JavaScript bis auf den Titel leer.

## K. Offene Punkte (entscheidet Felix)

1. **Wortliste länger offline?** Vorschlag: `maxAgeSeconds` für `api-search-index` auf 7 Tage. Online wird sie bei jeder Suche ohnehin im Hintergrund erneuert. Ohne die Änderung stimmt „Schnell nach Wörtern suchen“ nur in den ersten 3 Stunden.
2. **Benachrichtigungen verschicken:** eigener Auftrag. Vorschlag: mit „Wort des Tages“ anfangen. „Deine Beiträge“ braucht eine Verknüpfung zwischen Beitrag und Gerät, also auch einen Absatz im Datenschutz.
3. **Bildgröße messen?** Nur möglich, wenn der Bildserver CORS erlaubt und alle Bilder `crossorigin` bekommen. Vorschlag: nicht umbauen, nur die Anzahl zeigen.
4. **„Ohne Cookies“ bei „Besuche zählen“:** Das Zählen selbst setzt keins, das Ausschalten speichert aber eins (`mtm_consent_removed`). Vorschlag für den Aus-Zustand: „Aus. Dein Besuch wird nicht gezählt. Das merkt sich dein Browser mit einem Cookie.“ und „Ohne Cookies“ nur im An-Zustand.
5. **Spielname:** so lassen und den Text ergänzen? Vorschlag: „Die Rangliste bleibt, und dein Name dort auch.“
6. **Wartende Vorschläge:** Offline abgeschickte Vorschläge liegen mit Name und E-Mail in einer Warteschlange (IndexedDB), bis sie rausgehen. „Löschen“ nimmt sie nicht mit. Vorschlag: eigene Zeile „Wartende Vorschläge“, sobald es welche gibt. Nicht im Entwurf.

## L. Abnahme-Checkliste

1. Aufbau, Reihenfolge und Texte nach C bis H, wörtlich.
2. Aussehen: drei Vorschauen, Auswahl überlebt das Neuladen, Menü zieht mit und umgekehrt.
3. Install-Zeile in allen drei Fällen aus D2.
4. Besuche zählen: Schalter hier und auf `/datenschutz` zeigen immer denselben Stand.
5. D4 zeigt nur Vorhandenes. Löschen und Rückgängig stellen jeden der vier Bereiche genau wieder her.
6. Name und E-Mail: Ändern, Eintragen, Fehler, Abbrechen, Escape, beide leer. Das Vorschlagsformular übernimmt die Werte.
7. Benachrichtigungen: mit leerer Liste nicht im HTML. Mit einer Testart alle fünf Zustände aus F, ohne gesperrte Schalter.
8. „Das geht ohne Netz“ berücksichtigt abgelaufene Einträge.
9. App-Dateien haben keine Löschaktion, und kein Weg auf der Seite löscht sie.
10. Bilder ohne messbare Größe zeigen keine „0 B“.
11. „Alles neu laden“ ersetzt App-Dateien, lässt bei Fehlern die alten stehen und meldet den Service Worker nicht ab.
12. Ohne Verbindung sind Löschen und Neuladen gesperrt, mit Rückkehr der Verbindung wieder frei.
13. Name, E-Mail und Suchbegriffe tauchen in keinem `trackEvent` und keinem Log auf.
14. Barrierefreiheit nach I inklusive Fokus nach dem Löschen, axe ohne Befund in hell und dunkel, Touch-Ziele, 320px.
15. Beide Seiten bleiben `noindex` und nicht in der Sitemap. Server-Kopf und `noscript` sind da.
16. Tests: Unit für D4 (löschen, wiederherstellen), E, F, G1 (Gültigkeit), G2 (Zuordnung, unmessbare Größe), G3 (Ablauf mit Fehlerfall). `settings.spec.ts` und die alten Komponententests sind angepasst, nicht nur gelöscht.
17. Neue SCSS nutzt `mx.component` und nur semantische Tokens. `_app-settings.scss` und `_pwa-cache.scss` stehen nicht mehr in `stylelint.legacy-files.mjs`.
18. Ersetzte Komponenten und Styles sind entfernt, nichts bleibt ungenutzt.
19. Sichtprüfung hell und dunkel bei 390 und 1280px gegen `assets/`.

## M. Dateien

| Datei | Inhalt |
|---|---|
| `assets/EinstellungenV1DesktopLight.png`, `…DesktopDark.png` | Einstellungen Desktop, dunkel mit Toast |
| `assets/EinstellungenV1MobileLight.png`, `…MobileDark.png` | Mobil, dunkel ohne gemerkte Daten und als App |
| `assets/EinstellungenV1NameDesktop.png`, `…NameMobil.png` | Name und E-Mail, vier Zustände |
| `assets/EinstellungenV1MeldenZustaende.png` | Benachrichtigungen, fünf Zustände |
| `assets/EinstellungenV1Offline….png` | Offline-Daten: aufgeklappt, ohne Verbindung, mobil, leer |
| `design/EinstellungenV1.dc.html` | Komponente mit allen CSS-Werten (Klassen `st__…`). Eigenschaften `seite`, `zustand`, `melden`, `theme`, `size` |

Bei Widerspruch gilt die SPEC. Im Entwurf nur vereinfacht: Fokussprünge, Fristen in G1 und der Ablauf von „Alles neu laden“ sind dort nicht gebaut. Der Entwurf zeigt den Abschnitt Benachrichtigungen, die Seite zum Start nicht.

Im Repo betroffen (unter `website/`): `src/pages/settings/index.astro` und `cache.astro`; `src/components/AppSettings*.vue`, `PwaCache*.vue`, ggf. `ColorModePicker.vue`; `src/composable/useCacheStorage.ts`, `useNotificationSettings.ts`; `src/utils/matomoOptOut.ts` (Export); `src/services/pwa.ts` (vorhandenen Wechsel nutzbar machen); `src/styles/components/_app-settings.scss`, `_pwa-cache.scss`; `stylelint.legacy-files.mjs`; `astro.config.mjs` (Fristen als Konstante, K1); zugehörige Tests.
