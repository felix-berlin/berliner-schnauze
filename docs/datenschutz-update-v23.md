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
