# Datenschutz: Fakten für Melden und Antworten (Wortseite v23)

Entwurfsgrundlage für die Datenschutzerklärung (SPEC G3 nannte `docs/datenschutz-update-v18.md`, Punkt 5; die Datei
gibt es in diesem Repo nicht). Kein Rechtstext: die Fakten stammen aus dem Code, die Formulierung und die Prüfung
liegen bei dir.

## Melden einer Jeschichte oder Antwort (`POST /api/comment-reports`)

- Gespeichert werden: der freiwillige Grund (höchstens 300 Zeichen), der Bezug auf die gemeldete Jeschichte und ein
  Hash der Besucherkennung (`voterKey`, Cookie `bs_visitor`, nicht umkehrbar). Derselbe Hash gilt für Reaktionen und
  Meldungen auf allen Wörtern, ist also über Wörter hinweg verknüpfbar.
- Die IP-Adresse wird nur für die Mengenbegrenzung (eine Meldung je Jeschichte und 24 Stunden, zehn je Tag) im
  Arbeitsspeicher benutzt und nicht gespeichert.
- Mehrere Meldungen blenden die Jeschichte automatisch aus, bis die Redaktion sie prüft.
- Cloudflare Turnstile prüft vor dem Senden, ob ein Mensch sendet (wie bei den anderen Formularen).

## Antworten auf eine Jeschichte (`POST /api/comments`)

- Gespeichert werden: der Text (höchstens 500 Zeichen, Vorschlag G6), der freiwillige Name, ein Kurzkennzeichen je
  Wort (`authorTag`, 16 Zeichen eines Hashes aus Besucherkennung und Wort) und ein Hash des Bearbeitungsschlüssels.
- Jede Antwort wartet auf die Prüfung, bevor sie erscheint. Ohne Namen steht „aus der Community“.
- Der Bearbeitungsschlüssel liegt nur im Browser (`localStorage`, `bs-own-stories`) und nur fünf Minuten, danach
  entfällt Bearbeiten und Löschen.
- Eine Antwort vom Betreiber (`byOperator`) wird im CMS angelegt und trägt den Namen „Berliner Schnauze“.

## Aufbewahrung

- Nicht veröffentlichte, ausgeblendete, entfernte und selbst gelöschte Beiträge löscht der tägliche Job nach etwa
  sechs Monaten (`REMOVED_COMMENT_DAYS = 183`, `payload/src/jobs/retention.ts`); Reaktionen und Meldungen eines
  Beitrags gehen mit.
- Auf dem Gerät: `bs-reported-stories` (Ids gemeldeter Beiträge, für „Jemeldet“) und `bs-own-stories` (fünf Minuten).

## Prüfung gegen die veröffentlichte Erklärung (Stand 2026-12-06, Skill `gdpr-compliance`)

Verglichen wurde `https://berliner-schnauze.wtf/datenschutz` (Punkte 4 und 5) mit dem Code dieses Branches. Kein
Rechtstext, keine Rechtsberatung: Bei Fragen zur Rechtsgrundlage oder zu Aufsichtsbehörden entscheidet eine
Datenschutzjuristin oder ein Datenschutzjurist.

| #   | Schwere | Artikel                              | Befund                                                                                                                                                                                                                                                                                  | Vorschlag                                                                                                                                            |
| --- | ------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Mittel  | Art. 13 Abs. 1 lit. c, e; § 25 TDDDG | Punkt 4 nennt `bs-own-stories` nur als „Kommentarschlüssel und Liste Deiner Kommentare, Laufzeit: bis Du ihn löschst“. Der Code löscht Einträge nach 5 Minuten. `bs-reported-stories` (Ids gemeldeter Beiträge, für „Jemeldet“) fehlt ganz.                                             | Laufzeit „5 Minuten“ nennen, `bs-reported-stories` als eigenen Eintrag ergänzen (erforderlich für die gewünschte Funktion, § 25 Abs. 2 Nr. 2 TDDDG). |
| 2   | Mittel  | Art. 5 Abs. 1 lit. a, Art. 13        | Punkt 5 verspricht einen Zufallsnamen („Anonymer Berliner“) und dass die Kurzkennung ihn je Wort stabil hält. Neue Jeschichten und Antworten zeigen ohne Namen „aus der Community“ (`lib/story.ts`), ein neuer Zufallsname entsteht nicht mehr. Alte Zeilen behalten ihren `pseudonym`. | Text anpassen: ohne Namen steht „aus der Community“; die Kurzkennung bleibt nur technisch (Zuordnung für Moderation).                                |
| 3   | Mittel  | Art. 13                              | Punkt 5 spricht nur von „Kommentaren“ und „Links halten wir zur Prüfung zurück“. Jede Jeschichte und jede Antwort wartet auf die Prüfung; Antworten und das Melden einer Antwort sind wieder da.                                                                                        | Begriffe auf „Jeschichten“ und „Antworten“ umstellen; „jede neue Jeschichte und Antwort wird vor der Veröffentlichung geprüft“.                      |
| 4   | Niedrig | Art. 13 Abs. 1 lit. e                | Bearbeiten und Löschen: Die Erklärung kennt keine Frist. Technisch gilt: nur fünf Minuten, Bearbeiten nur solange die Jeschichte noch nicht freigegeben ist, Löschen auch danach. Danach nur über die Redaktion.                                                                        | Frist und den Weg über die Redaktion nennen (Art. 17 bleibt über die Redaktion erfüllbar).                                                           |
| 5   | Niedrig | Art. 5 Abs. 1 lit. c                 | Der Browser speichert für fünf Minuten den Text der eigenen Jeschichte (`bs-own-stories`), damit Bearbeiten ohne Server-Konto geht.                                                                                                                                                     | In Punkt 4 erwähnen (steht auf dem Gerät der Person, keine Weitergabe).                                                                              |
| 6   | Niedrig | Art. 6 Abs. 1 lit. a                 | Der freiwillige Bezirk einer Jeschichte (öffentlich „aus Pankow“) wird gespeichert und angezeigt, steht aber nicht in Punkt 5. Das Feld gab es schon vor v23.                                                                                                                           | In Punkt 5 als freiwillige, öffentliche Angabe aufführen, Rechtsgrundlage Einwilligung.                                                              |
| 7   | Info    | Art. 28, Art. 30                     | Meldungen und Antworten laufen über Turnstile (Cloudflare, US). Die Erklärung nennt Turnstile unter Punkt 2.                                                                                                                                                                            | Prüfen, ob das Verzeichnis der Verarbeitungstätigkeiten (Art. 30) die neuen Formulare (Melden, Antworten) enthält.                                   |

In Ordnung (mit dem Code abgeglichen): die Hashes (`bs_visitor`, SHA-256, `authorTag` mit 16 Zeichen), die
Aufbewahrung von sechs Monaten (183 Tage), die Löschung von Reaktionen und Meldungen mit dem Beitrag, die
Benachrichtigung der Redaktion per Mail, die automatische Ausblendung ohne Art. 22-Wirkung, die IP-Adresse nur im
Arbeitsspeicher. Der Betreiberhinweis „Berliner Schnauze“ (`byOperator`) enthält keine personenbezogenen Daten.

Offen und von mir nicht zu entscheiden: ob die automatische Ausblendung bei mehreren Meldungen eine eigene Information
nach Art. 13 Abs. 2 lit. f braucht (die Erklärung verneint Art. 22 ausdrücklich), und die Höchstlänge von 500 Zeichen
(G6, Datenminimierung).
