# Handoff Spec: Berliner oder nich? v2 (Spiel, Ergebnis, Rangliste)

Stand 22. Dezember 2026. Canvas „Berliner Schnauze · aktuell“, Seite „Berliner oder nich? v1 · Spiel, Ergebnis, Rangliste“. Abgeglichen mit dem Repo, Commit `f6189c5` (v7.3.0).

**v2**, weil im Repo schon `docs/design/bon/` liegt. Diese SPEC ersetzt dort Aussehen, Aufbau und Texte. **Unverändert gelten:** Spielregeln (§2), Wischgeste (§10), View Transitions (§13), Endpunkte, Wertung und Namensfilter. Bei Widerspruch gilt diese SPEC.

Betroffen: `/games/berliner-oder-nicht`, `…/rangliste`, `…/share`. Adressen bleiben.

**Leitlinie:** Ein Klick bis zum ersten Wort. Im Spiel sieht man nur Wort, Antwort und Serie. Alles andere kommt danach.

## Inhalt
- A. Regeln
- B. Tokens
- C. Name des Spiels
- D. Start
- E. Spiel
- F. Rückmeldung
- G. Ergebnis
- H. Rangliste
- I. Geteiltes Ergebnis
- J. Spielercode
- K. Barrierefreiheit
- L. SEO und Technik
- M. Offene Punkte
- N. Abnahme-Checkliste
- O. Dateien

---

## A. Regeln

- „du“ immer klein. Ich-Form, nie „wir/uns/unser/wa“. Keine Emojis, keine Gedankenstriche, kein `᛫`, keine Pfeile als Textzeichen.
- Überschriften, Rückmeldungen und Fehlertitel dürfen berlinern, Erklärungen sind klares Hochdeutsch.
- Alle Namen, Punkte, Plätze und Prozentwerte im Entwurf sind erfunden. **Echte Spielernamen nie in Tests, Screenshots oder Chat.**
- Fraktur entfällt auf allen drei Seiten. Überschriften Fira Sans Extra Condensed, **das Spielwort in der Fließtextschrift**, auch als `h2`.
- Orange Fläche: genau ein Hauptknopf je Ansicht. Rot und Grün nur als Icon und Fehlertext, nie als Fläche. „Nee“ und „Ja“ sehen gleich aus.
- Radius 4, Pillenform nur bei den Zeiträumen der Rangliste. Klickbares mindestens 44px (`var(--size-tap-target)`), ausgenommen Links im Fließtext.
- Umbruch: unter 808 mobil, ab 808 Desktop, per Container-Abfrage. Inhaltsbreite 1120px, Spiel 560px.

## B. Tokens

| Teil | Mockup hell / dunkel | Token |
|---|---|---|
| Seitengrund mit Punkten | `#efe6db` / `#1b2127` | `--color-surface-ground`, `o-dot-ground` |
| Spielkarte | `#fff` / `#3a4550` | **Vorschlag aus `anki-v1`:** `color.warm.flashcard` |
| Kante der Karte und des Stapels | wie Linien / `#5d6975` | **Vorschlag aus `anki-v1`:** `color.warm.flashcard-edge` |
| Antwortknöpfe, eigene Zeile, Kästen | `#fff` / `#2e363f` | `--color-warm-sheet` |
| Nebentext | `#4a545e` / `#a8b2bc` | `--color-warm-muted` |
| Titel, Fließtext, Linien | | `--color-text-strong`, `--color-text-body`, `--color-border-card` |
| Leere Serienfelder, Code-Blöcke | Textfarbe 11 % | `--color-surface-tint` |
| Hauptknopf | `#b23b27`, weiß | `c-button` `primary` |
| Volle Herzen, volle Serienfelder | `#b23b27` / helleres Orange | `--color-accent-solid`, dunkel eine Stufe heller |
| Frage über dem Wort, Plätze 1 bis 3, erreichte Stufen | `#b23b27` / `#f0ac85` | `--color-text-accent` |
| Fehlertext | `#c62828` / `#ff8a80` | **Vorschlag aus `einstellungen-v1`:** `color.text.danger`. `--color-status-danger` ist als Text zu schwach |

Sind die Vorschläge dort schon entschieden, gilt die Entscheidung. Weitere neue Tokens sind nicht vorgesehen. Die Karte ist dieselbe wie die Übungskarte auf `/anki`: Ist `anki-v1` umgesetzt, Stile teilen statt kopieren.

## C. Name des Spiels

Überall **„Berliner oder nich?“**: H1, Brotkrumen, `<title>`, Schema `name`, Beschreibungen, Teilen-Text, Rangliste, geteiltes Ergebnis. Heute steht in den drei Spielseiten „nicht?“, auf Startseite, Footer und 404 schon „nich?“. Adresse, Matomo-Ereignisse und der Wert `berliner-oder-nicht` bleiben, sonst reißen Links und Statistik.

## D. Start

| Teil | Inhalt |
|---|---|
| Brotkrumen | Start / Berliner oder nich? |
| H1 | „Berliner oder nich?“, Fira 800, 3,5rem / mobil 2,5rem |
| Satz | „Echtes Berlinerisch, frei erfunden oder doch nur Hochdeutsch? Du liest ein Wort und entscheidest. Drei Fehler, dann ist Schluss.“ |
| Hauptknopf | „Los jeht’s“, mobil volle Breite |
| Daneben | „Dein Rekord: 210 Punkte“, nur wenn größer 0 |

**Desktop:** Raster `1fr | 500px`, Abstand 64px, mittig. Rechts die Probekarte. **Mobil:** Text, Knopf, Rekord, Probekarte.

**Entfällt vor dem Start:** Namensfeld, „Spiel“-Label, Regelkarte neben dem Titel.

### D1. Probekarte
- Karte auf einem Stapel (zwei Kanten je 7px versetzt), mindestens 270px hoch. Kalle lugt drüber (`BerlinerBaer`, Form `peek`, 210px / mobil 190px breit, Krallen vor der Kartenkante).
- „Is dit Berlinerisch?“, darunter „Muckefuck“, 3rem / mobil 2,375rem, gestrichelt unterstrichen. Darunter die Antwortknöpfe aus E3 und „Karte zum Ausprobieren, zählt noch nicht.“
- Nach der Antwort: Rückmeldung wie F ohne Punkte und Zeitbalken, Knopf „Jetzt richtig spielen“. Darunter bei Richtig „Du hast den Bogen raus.“, sonst „Macht nichts, die zählte noch nicht.“
- Kein Aufruf an die BON-Endpunkte. **Logik mit `BonTeaser.vue` teilen** (Startseite), dort gibt es Antwort, Wischen und Pfeiltasten schon.
- Wer von der Startseite über „Weiterspielen“ kommt, hat schon eine Probekarte beantwortet: siehe L3.

### D2. Unter dem ersten Bildschirm
1. **„So jeht’s“**, drei Spalten (Abstand 56px), mobil untereinander, je Bild, H3, Text:
   - „Lesen, entscheiden“: „Links für Nee, rechts für Ja. Du kannst tippen, wischen oder die Pfeiltasten nehmen.“
   - „Drei Leben“: „Jeder Fehler kostet eins. Nach dem dritten ist die Runde vorbei.“
   - „Die Serie macht’s“: „Jede richtige Antwort bringt 10 Punkte. Ab drei in Folge zählen sie doppelt, später drei- und fünffach.“ Bild ist die Serienleiste aus E2 mit sechs Feldern.
2. **„Diese Woche vorn“**: die ersten drei aus der Wochenrangliste, Link „Ganze Rangliste“. Bei weniger als drei Spielern so viele, wie da sind. Bei keinem: „Diese Woche hat noch keiner gespielt. Der erste Platz ist frei.“
3. **„Echt oder ausgedacht?“**: „Die Berliner Wörter stammen alle aus dem Wörterbuch. Dazwischen stecken erfundene und ganz normale hochdeutsche.“ (Link auf `/wort`), „Nach der Runde siehst du jedes Wort noch mal und kannst nachlesen, was es heißt.“
4. „Schon auf einem anderen Gerät gespielt?“ mit „Spielercode einlösen“, klappt J an Ort und Stelle auf.

### D3. Offline
Kasten mit durchgestrichenem WLAN: „Du bist gerade offline“, „Die Karten kommen vom Server. Sobald du wieder Netz hast, geht’s los.“ „Los jeht’s“ ist `aria-disabled`. Die Probekarte geht weiter, „Jetzt richtig spielen“ ist ebenfalls gesperrt.

## E. Spiel

560px breit, Abstand oben 36px / mobil 20px. Reihenfolge: Kopfzeile, Serie, Karte, Antworten, Hinweis, „Runde beenden“. Header und Seitengrund bleiben, die Abschnitte aus D2 sind weg. Bei 390 × 844 passt alles bis „Runde beenden“ auf den Bildschirm.

### E1. Kopfzeile
Links drei Herzen (28px, verloren als Kontur), rechts die Punkte (Fira 800, 3rem) mit „Punkte“. **Der Spielername entfällt hier.**

### E2. Serienleiste
Ersetzt die vier Multiplikator-Felder. Zeile darüber: links „Serie 4, Punkte ×2“, rechts „noch 2 bis ×3“. Zehn Felder, 10px hoch, 4px Abstand. Unter Feld 3, 6 und 10 steht rechtsbündig „×2“, „×3“, „×5“, erreicht in Akzentfarbe.

| Serie | links | rechts |
|---|---|---|
| 0 | „Noch keine Serie“ | „noch 3 bis ×2“ |
| 1 bis 2 | „Serie 1“ | „noch 2 bis ×2“ |
| ab 3, 6 | „Serie 3, Punkte ×2“ | „noch 3 bis ×3“ |
| ab 10 | „Serie 12, Punkte ×5“ | „mehr jeht nich“ |
| letztes Leben weg | „Runde vorbei“ | leer |

Schwellen aus `computeMultiplier` in `payload-app/bon-rules` ableiten, nicht doppelt festlegen.

### E3. Karte und Antworten
- Karte mindestens 330px / mobil 312px hoch, oben links „Karte 4“ (fortlaufend über alle Stapel, „von 20“ und „Stapel“ entfallen). Mitte: „Berlinerisch oder nich?“, darunter das Wort. Lange Wörter umbrechen (`overflow-wrap: anywhere`, `hyphens: auto`).
- Zwei gleiche Knöpfe, 68px hoch, 12px Abstand: links Pfeil, „**Nee**“, „erfunden oder Hochdeutsch“; rechts „**Ja**“, „Berlinerisch“, Pfeil. Pfeile sind Icons.
- Hinweis: Touch „Wischen geht auch.“, sonst „Die Pfeiltasten gehen auch.“ Der Wischhinweis mit der Hand beim allerersten Mal bleibt, ebenso die Einblendungen „Nee“ und „Ja“ beim Ziehen.

### E4. „Runde beenden“
Der Server wertet nur Runden, die am letzten Leben oder nach der letzten Karte enden. Deshalb:
- **Noch keine Antwort gegeben:** ohne Frage zurück zum Start.
- **Sonst** erscheint an der Stelle des Links ein Kasten (`role="alertdialog"`): „**Aufhören?** Dann zählt die Runde nicht für die Rangliste.“ mit „Weiterspielen“ (Knopf, bekommt den Fokus) und „Runde beenden“ (Link). Escape heißt Weiterspielen.
- Solange der Kasten offen ist, steht der Zeitbalken, und Pfeiltasten antworten nicht. Nach „Weiterspielen“ während einer Rückmeldung geht es nach 1,2 Sekunden weiter.

### E5. Zwischenzustände
| Fall | Karte |
|---|---|
| Neue Karten laden | grauer Balken, „Neue Karten werden jemischt …“, Knöpfe gesperrt |
| Karten kommen nicht, wiederholbar | „Hat nich jeklappt“, „Die Karten sind nicht angekommen. Deine Punkte und Leben bleiben dir.“, „Nochmal versuchen“ |
| Nicht wiederholbar | „Hat nich jeklappt“, Meldung des Servers, dazu „Diese Runde geht nicht weiter.“, Knopf „Neue Runde“ |

## F. Rückmeldung

Die Karte klappt an derselben Stelle um. Gleiche Mindesthöhe, damit nichts springt.

| | Richtig | Daneben |
|---|---|---|
| Kopf (Fira 800, 2rem, Icon) | „Richtig!“, ab ×3 „Knorke, weiter so!“ | „Daneben!“ |
| Wort | 2,25rem, ohne Unterstreichung | ebenso |
| Darunter | Bedeutung, „Dit Wort is erfunden.“ oder „Dit is Hochdeutsch.“ | ebenso |
| Zeile (700, Textfarbe, nicht orange) | „+20 Punkte“ | „Ein Leben weg, die Serie beginnt neu“, beim letzten „Dit war dein letztes Leben“ |
| Link | | bei Berliner Wörtern „Mehr zu Jieper“, neuer Tab |
| Standzeit | **1.400 ms** (heute 900) | **3.200 ms** (heute 2.500) |
| Hinweis | Touch „Geht gleich weiter. Tippen für sofort.“, sonst „Geht gleich weiter. Maus auf der Karte hält an.“ | ebenso, beim letzten Leben „Gleich kommt dein Ergebnis.“ |

- Zeitbalken 4px am unteren Kartenrand, Nebentextfarbe.
- Der gewählte Knopf behält einen kräftigen Rahmen, nach innen gezeichnet (`box-shadow: inset`), beide sind `aria-disabled` und bleiben stehen.
- Anhalten wie heute mit Maus und Finger, danach 1,2 Sekunden. **Neu:** auch solange der Tastaturfokus in der Karte liegt, zum Beispiel auf „Mehr zu …“. Pfeiltasten, Enter und Leertaste gehen weiter sofort zur nächsten Karte.
- Sperrzeiten, Vibration und Übergänge bleiben (`FEEDBACK_LOCK_MS`, `CARD_LOCK_MS`).

## G. Ergebnis

**Desktop:** zwei Spalten (Abstand 72px): links Ergebnis, rechts Platz. Darunter über die ganze Breite „Deine Runde“, dann Spielercode. **Mobil** in derselben Reihenfolge untereinander.

### G1. Linke Spalte
- H1 „Aus die Maus!“, ohne Namen. Punkte Fira 800, 8rem / mobil 6rem, daneben „Punkte“.
- Neuer Rekord: „Neuer Rekord, vorher 210“ in Akzent. Beim ersten Spiel nur „Dein erster Rekord“. Sonst „Dein Rekord steht bei 310 Punkten“.
- „14 von 17“ richtig, „7“ beste Serie. **Prozentwert, „besser als …“ und die vier Kacheln entfallen.**
- „Nochmal spielen“ (Hauptknopf), „Ergebnis teilen“ (Outline).
- Kalle rechts (170px / mobil 112px): Rekord `cheer`, sonst `thumbs-up`, selbst beendet `blank`.

### G2. Rechte Spalte
| Fall | Überschrift | Inhalt |
|---|---|---|
| Gewertet, diese Runde zählt | „Platz 12 diese Woche“ | „von 340, noch 41 Punkte bis Platz 11“, fünf Zeilen aus `around` |
| Gewertet, aber eine frühere Runde war besser | „Platz 11 diese Woche“ | „Es zählt deine beste Runde der Woche, und die hatte 310 Punkte.“, fünf Zeilen |
| Selbst beendet | „Ohne Wertung“ | „Du hast vor dem dritten Fehler aufgehört. In die Rangliste kommen nur Runden, die zu Ende gespielt sind.“ |
| Speichern fehlgeschlagen, wiederholbar | „Noch nich jespeichert“ | „Dein Ergebnis ist nicht angekommen. Ohne Speichern fehlt die Runde in der Rangliste.“, „Nochmal speichern“ |
| Speichern abgelehnt, nicht wiederholbar | „Ohne Wertung“ | Meldung des Servers, kein Knopf |
| Gespeichert, aber kein Platz geliefert | „Jespeichert“ | „Deinen Platz siehst du gleich in der Rangliste.“ |

- Zweiter Fall: eigene Zeile in `around` hat mehr Punkte als diese Runde.
- Selbst beendet erkennt das Spiel über `endedEarly`. **Dann `finish` gar nicht erst aufrufen:** Der Server lehnt es immer mit 400 ab, und heute erscheint deshalb eine Fehlermeldung.
- Platz 1: statt „noch … bis“ steht „von 340, besser jeht’s nich“.
- Immer darunter „Ganze Rangliste“.

### G3. Name
Nur bei gewerteten Runden, direkt unter den fünf Zeilen.
- **Noch anonym:** Kasten „Wie willst du hier heißen?“, Feld (Platzhalter „Anonym #K7QX“ mit der echten Kennung), „Eintragen“, „Höchstens 24 Zeichen, für alle sichtbar. Ohne Namen bleibst du anonym.“
- **Name bekannt:** „Du spielst als **Kiez-Kim**. Ändern“, öffnet denselben Kasten vorbefüllt mit „Abbrechen“.
- Speichert über `renamePlayer` (`PATCH /api/bon/player`), danach `around` neu laden wie heute. Der Fokus geht auf „Ändern“, die eigene Zeile zeigt sofort den Namen.

| Fehler | Text |
|---|---|
| Name abgelehnt | „Der Name jeht so nich. Bitte keine Beleidigungen.“ |
| Rechtsextremer Name | Hinweis mit Link zu EXIT-Deutschland **unverändert** übernehmen |
| Zu oft geändert (429) | „Für heute reicht’s mit Umbenennen. Morgen geht es wieder.“ |
| Netzfehler | „Dein Name ist nicht angekommen. Versuch es noch mal.“ |

Weil `start` und `finish` ohne Namensfeld laufen, schickt der Client weiter den lokal bekannten Namen mit.

### G4. „Deine Runde“
Zwei Spalten, mobil untereinander: „Daneben jelegen 3“ zuerst, dann „Jewusst 14“. Je Zeile Wort und darunter Bedeutung, „erfunden“ oder „Hochdeutsch“. Berliner Wörter sind als ganze Zeile ein Link auf die Wortseite mit Pfeil. **Erfundene Wörter nicht durchstreichen**, das wirkt wie ein Fehler. „Jewusst“ zeigt fünf Zeilen, dann „9 weitere zeigen“. Eine leere Spalte entfällt. „Alle Wörter im Wort-Index“ entfällt.

### G5. Teilen
Text: „Ick hab 240 Punkte bei „Berliner oder nich?“ jeschafft. Schaffst du mehr? {Link}“. Platz nur ergänzen, wenn diese Runde zählt: „Ick hab 240 Punkte … jeschafft, Platz 12.“ Kopiert: Knopf zeigt zwei Sekunden „Text kopiert“. Fehler: „Teilen hat nich jeklappt. Versuch es noch mal.“

## H. Rangliste

- Brotkrumen Start / Berliner oder nich? / Rangliste. H1 „Rangliste“, „340 Leute haben diese Woche gespielt. Es zählt die beste Runde.“, je Zeitraum „diesen Monat“, „bisher“.
- Zeiträume als Pillen (`aria-pressed`): „Diese Woche“, „Dieser Monat“, „Insgesamt“.
- **Desktop:** Raster `1fr | 300px`, Abstand 64px. Spalten Platz, Name, richtig, Serie, wann, Punkte. **Mobil:** Platz, Name mit „82 % richtig, Serie 7“, Punkte.
- Plätze 1 bis 3 größer und in Akzent. Eigene Zeile auf Fläche mit 4px Streifen links, „(du)“ hinter dem Namen, `aria-current="true"`. Liegt sie weiter unten: „…“ und die eigene Zeile mit je einem Nachbarn.
- Darunter „Mehr anzeigen“ und „Namen melden“ (Verhalten wie heute, „Gemeldet, danke!“).

**„Dein Platz“** (Desktop rechts, mobil unter der Liste): Platz groß, „von 340“, „Mit 240 Punkten. Noch 41 bis Platz 11.“, „Nochmal spielen“ (Hauptknopf), „Du spielst als Kiez-Kim. Ändern“ (wie G3).

**Leiste, nur mobil:** klebt unten, solange die eigene Zeile **nicht** im Bild ist: „12“, „240 Punkte“, „von 340 diese Woche“, „Zu mir“. Springt zur eigenen Zeile und setzt den Fokus dorthin. Toasts sitzen darüber.

| Zustand | Inhalt |
|---|---|
| Noch nicht gespielt | „Du fehlst hier noch“, „Spiel eine Runde, dann siehst du, wo du landest.“, „Los jeht’s“, „Schon auf einem anderen Gerät gespielt?“, „Spielercode einlösen“. Keine Leiste, mobil steht der Kasten über der Liste |
| Leer | „Hier ist noch Platz“, „In diesem Zeitraum hat noch keiner gespielt.“, „Los jeht’s“ |
| Laden | acht Platzhalterzeilen, `aria-busy` |
| Fehler | „Hat nich jeklappt“, „Die Rangliste ist gerade nicht zu erreichen.“, „Nochmal versuchen“ |

## I. Geteiltes Ergebnis (`/share`)

Aufbau wie der Start: links Text, rechts die Karte mit Kalle.

| Teil | Inhalt |
|---|---|
| H1 | „Moabit-Moni fordert dich raus“, ohne oder mit anstößigem Namen „Jemand fordert dich raus“ |
| Satz | „Bei „Berliner oder nich?“ entscheidest du, welche Wörter echtes Berlinerisch sind. Drei Fehler, dann ist Schluss. Schaffst du mehr?“ |
| Knöpfe | „Herausforderung annehmen“ (startet sofort eine Runde, L3), „Rangliste“ |
| Karte | „240 Punkte“, „14 von 17 richtig, beste Serie 7“, „Gespielt am 22. Dezember 2026“ |
| Link kaputt | „Dit Ergebnis is weg“, „Der Link ist unvollständig oder wurde verändert. Selbst spielen geht trotzdem.“, „Los jeht’s“ |

Die Werte stammen aus dem Link und lassen sich von jedem ändern. Namensprüfung und Formprüfung aus `BonShareView.vue` und `bonShare.ts` unverändert übernehmen. Das englische „Score“ und „Best Streak“ und der Pillenknopf entfallen.

## J. Spielercode

Steht im Ergebnis als letzter Abschnitt, aufklappbar auf Start und Rangliste. Logik und Endpunkte unverändert (`BonPlayerCode.vue`).

| Zustand | Inhalt |
|---|---|
| Kein Code | „Auf einem anderen Gerät weiterspielen“, „Mit einem Spielercode nimmst du Namen und Ergebnisse mit. Oder holst sie zurück, wenn die Cookies weg sind.“, „Spielercode holen“, „Ich hab schon einen“ |
| Code geholt | „Dein Spielercode“, drei Blöcke, „Code kopieren“, „Link kopieren“, „QR-Code zeigen“, Warnung „Wer diesen Code hat, kann unter deinem Namen spielen. Schreib ihn dir auf und gib ihn nicht weiter.“ |
| QR offen | wie heute, „Mit dem Handy scannen, dann bist du dort gleich als Kiez-Kim drin.“ |
| Einlösen | Feld „Spielercode“, Platzhalter „XXXX-XXXX-XXXX“, „Einlösen“, „Groß und klein, Leerzeichen und Striche sind egal.“, „Abbrechen“ |
| Über einen Link geöffnet | Feld vorbefüllt, „Der Code kommt aus einem Link. Löse ihn nur ein, wenn es deiner ist.“ **Nie von selbst einlösen** |
| Falscher Code | „Den Code kenn ick nich. Schau noch mal genau hin.“ |
| Zu viele Versuche | „Zu ville Versuche. In 10 Minuten geht es wieder.“, Knopf gesperrt |
| Eingelöst | „Willkommen zurück, Kiez-Kim!“ (ohne Namen „Willkommen zurück!“), „Dein Name und deine Ergebnisse sind jetzt auch hier. Dein Rekord: 870 Punkte.“, „Los jeht’s“ |

Kommt jemand über einen Link mit Code, öffnet sich der Abschnitt auf dem Start **oben**, vor der Probekarte.

## K. Barrierefreiheit

- Eine H1 je Ansicht. Im Spiel ist sie unsichtbar („Berliner oder nich? Spiel läuft“), das Wort ist die H2.
- Reihenfolge im Spiel: Karte, „Nee“, „Ja“, „Runde beenden“. Der Fokus bleibt nach der Antwort auf dem Knopf.
- Herzen: ein `role="img"` mit „Noch 2 Leben von 3“. Serienfelder sind `aria-hidden`, der Text darüber trägt die Angabe.
- Rückmeldung als `role="status"` wie heute in einem Satz („Richtig! Plauze heißt Bauch. Plus 20 Punkte.“). Punkte `aria-live="polite"`.
- Im Ergebnis geht der Fokus auf die H1. Speicherfehler `role="alert"`.
- Rangliste als `<ol role="list">`, Kopfzeile `aria-hidden`, Platz mit unsichtbarem „Platz“ davor.
- `prefers-reduced-motion`: kein Umklappen, kein laufender Balken, Standzeit bleibt. Kalle steht still.
- Gemessen auf vier Boards: niedrigster Kontrast 4,79 zu 1 (hell) und 5,36 zu 1 (dunkel, Fehlertext). Kein Überlauf bei 360 und 320px.

## L. SEO und Technik

1. **Startseite des Spiels vom Server:** Heute rendert `client:only` nur eine unsichtbare H1. Brotkrumen, H1, Satz, „So jeht’s“, „Diese Woche vorn“ und „Echt oder ausgedacht?“ müssen im HTML stehen. Nur Knopf, Probekarte und Spiel brauchen JavaScript. Während des Spiels sind diese Abschnitte ausgeblendet (`hidden`), nicht nur überdeckt.
2. `<title>`: „Berliner oder nich? Das Spiel zum Berliner Dialekt | Berliner Schnauze“. Schema `VideoGame` bleibt, `name` nach C.
3. **Direktstart:** „Herausforderung annehmen“ und „Weiterspielen“ (Startseite) verlinken auf `/games/berliner-oder-nicht#los`. Die Seite startet dann sofort und entfernt den Anker mit `history.replaceState`. Das Skript für `#code=` nicht stören. Ohne Netz bleibt der Start stehen.
4. `/share` steht heute nicht in der Sitemap, hat aber kein `noindex` (M5). Der Inhalt des Links geht in kein Matomo-Ereignis. **Heute steht dort der Spielername** (`data-content-piece` in `BonShareView.vue`): auf „Spielergebnis“ ohne Name und Punkte ändern.
5. Übrige Ereignisse unverändert (`Game`, `Result Shared`, `New Highscore` …). Die Karte behält ihre `data-content-*`-Angaben.
6. Morphs aus §13: „Los jeht’s“ zur Karte, Punkte zur Punktzahl, eigene Zeile zur Rangliste bleiben. Neue Übergänge kommen nicht dazu.
7. `_berliner-oder-nicht.scss` verlässt `stylelint.legacy-files.mjs`. Nicht mehr gebraucht: `_bon-rules.scss`, `_bon-placement.scss` in alter Form, `c-band` auf diesen Seiten.
8. Die alte `docs/design/bon/SPEC.md` bekommt oben einen Hinweis auf diese SPEC. `.claude/rules/website-bon.md` und `docs/claude/website-bon.md` anpassen.

## M. Offene Punkte (entscheidet Felix)

1. **Rekord bei selbst beendeter Runde:** Heute zählt sie als persönlicher Rekord, obwohl sie nicht in die Rangliste kommt. Vorschlag: nur zu Ende gespielte Runden zählen.
2. **Standzeiten 1,4 und 3,2 Sekunden:** Startwerte. Nach ein paar echten Runden nachstellen, als zwei Konstanten an einer Stelle.
3. **Code einlösen, wenn hier schon jemand spielt:** Der Browser wechselt ohne Nachfrage. Ergebnisse des bisherigen Spielers sind danach nur mit dessen Code erreichbar, und den hat vielleicht niemand notiert. Vorschlag: einen Satz ins Einlösen, wenn schon Ergebnisse da sind: „Hier spielt schon Anonym #K7QX. Hol dir vorher dessen Code, sonst kommst du nicht mehr an die Ergebnisse.“
4. **Wort auf der Probekarte:** „Muckefuck“ fest im Code oder aus dem Wörterbuch? Vorschlag: fest, mit Bedeutung und Link, sonst hängt der Start an der Datenbank.
5. **Geteilte Ergebnisse in der Suche:** Vorschlag `noindex, follow` für `/share`. Der Inhalt kommt nur aus dem Link und sieht ohne ihn aus wie eine Fehlerseite.

## N. Abnahme-Checkliste

1. „Berliner oder nich?“ überall nach C. Ein Suchlauf findet „oder nicht?“ nur noch in Adressen, Ereignissen und alten Dokumenten.
2. Start nach D, kein Namensfeld, ein Klick bis zum ersten Wort.
3. Ohne JavaScript stehen H1, Regeln, die ersten drei und die Erklärung im HTML.
4. Probekarte ruft keinen BON-Endpunkt auf und teilt die Logik mit der Startseite.
5. Serienleiste in allen fünf Fällen aus E2, Schwellen aus `bon-rules`.
6. „Runde beenden“: ohne Antwort direkt zum Start, sonst Nachfrage, Zeit steht, Escape spielt weiter.
7. Rückmeldung: vier Fälle (richtig, Berliner Wort, erfunden, Hochdeutsch), Standzeiten als Konstanten, Anhalten mit Maus, Finger und Fokus.
8. Zwischen Frage und Rückmeldung verschiebt sich nichts unterhalb der Karte, solange der Inhalt in die Mindesthöhe passt.
9. Ergebnis in allen sechs Fällen aus G2. Selbst beendet ruft `finish` nicht auf.
10. Name: eintragen, ändern, alle vier Fehler aus G3, EXIT-Hinweis unverändert.
11. „Deine Runde“: Fehler zuerst, nichts durchgestrichen, Links nur bei Berliner Wörtern.
12. Rangliste mit allen Zuständen aus H, Leiste nur solange die eigene Zeile nicht zu sehen ist.
13. Geteiltes Ergebnis mit Namen, ohne Namen, anstößigem Namen, kaputtem Link. Kein Spielername in Matomo.
14. `#los` startet sofort und verschwindet aus der Adresse, `#code=` funktioniert weiter und löst nie von selbst ein.
15. Spielercode in allen acht Zuständen aus J.
16. Barrierefreiheit nach K, axe ohne Befund in hell und dunkel, eine ganze Runde nur mit der Tastatur, 320px.
17. Tests angepasst, nicht nur gelöscht: Unit-Tests der Bon-Komponenten, `bon-game.spec.ts`, `bon-share.spec.ts`. Neue visuelle Vergleichsbilder nur mit erfundenen Namen.
18. Nur semantische Tokens, `mx.component`, alte Styles entfernt, Dokumente aus L8 angepasst.
19. Endpunkte, Wertung, Namensfilter und Wischgeste sind unverändert.
20. Sichtprüfung hell und dunkel bei 390 und 1280px gegen `assets/`.

## O. Dateien

| Datei | Inhalt |
|---|---|
| `assets/BonV1Start….png` | Start, hell, dunkel (Desktop offline), mobil |
| `assets/BonV1Spiel….png` | Frage, Richtig, Daneben, letztes Leben, Laden, Fehler, Aufhören |
| `assets/BonV1Ergebnis….png` | Rekord, bessere Runde, selbst beendet, Speicherfehler, Name abgelehnt |
| `assets/BonV1Rangliste….png` | Desktop, noch nicht gespielt, mobil, mit Leiste |
| `assets/BonV1Geteilt….png` | mit Namen, Link kaputt, mobil |
| `assets/BonV1CodeZustaende.png` | Spielercode, sechs Zustände |
| `design/BonV1.dc.html` | Komponente mit allen CSS-Werten (Klassen `bo__…`, dazu `ak__…` von der Anki-Seite). Eigenschaften `seite`, `zustand`, `theme`, `size` |

Nicht im Entwurf, nur hier beschrieben: Wischen, QR-Code, EXIT-Hinweis, die Fälle „nicht wiederholbar“, „kein Platz geliefert“ und „Platz 1“, leere und ladende Rangliste. Die Leiste klebt im Entwurf immer.

Im Repo betroffen (unter `website/`): `src/pages/games/**`, `src/components/games/*.vue`, `src/components/home/BonTeaser.vue` (geteilte Probekarte, Link), `src/composable/useBon.ts`, `src/utils/bonShare.ts` (nur Texte), `src/styles/components/_bon-*.scss`, `_berliner-oder-nicht.scss`, `stylelint.legacy-files.mjs`, zugehörige Tests und die Dokumente aus L8.
