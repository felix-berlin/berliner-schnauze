---
name: wort-pruefung
description: Use when a Berliner Schnauze word entry (Payload `words`) or submission (Payload `suggestions`) needs a linguistic or scholarly check — meaning, translation, etymology, regional marking (berlinisch?), facts, IPA, stress, grammar, examples, related words — or when someone asks whether a word's content is correct, belegt, sourced or wissenschaftlich haltbar. Triggers on "prüf das Wort", "sprachwissenschaftlich prüfen", "Linguist", "stimmt die Herkunft", "ist das wirklich berlinisch", "Belege für", "Quellen zum Wort".
argument-hint: "<Wort, words-ID oder Vorschlagslink> [weitere …]"
---

# Wortprüfung (sprachwissenschaftlich, nur Bericht)

Prüfe Wörter und Vorschläge anhand nachprüfbarer Belege. Ergebnis ist **nur ein Bericht**. Verwende ausschließlich lesende Payload-Tools. Das Payload-MCP zeigt standardmäßig auf Production.

**Kernregel (Belegprinzip):** Eine Aussage ist nur so stark wie die Quelle, die du **selbst geöffnet** hast, mit Stellennachweis. Alles andere ist „unbelegt“, egal wie plausibel.

## Methode (wie Lexikografen arbeiten)

1. **Belege sammeln:** Fundstellen des Wortes in Wörterbüchern, Fachliteratur und datierten Texten. Mehrere Quellen, nicht eine.
2. **Hilfsmittel abgleichen:** die großen historischen Wörterbücher (Grimm, Adelung, Campe, Pfeifer) obligatorisch auf weitere Belege und Lücken prüfen.
3. **Gebrauchstypen bilden:** Belege mit gleichem Gebrauch zu Bedeutungen gruppieren. Die Bedeutung folgt aus den Belegen, nicht aus der Übernahme einer einzelnen Wörterbuchdefinition.
4. **Markieren** (diasystematisch), jede Markierung braucht einen Beleg:
   - **diatopisch:** berlinisch, brandenburgisch, norddeutsch, „landschaftlich“, überregional? Für Berliner Schnauze die wichtigste Frage: **Ist das Wort als berlinisch belegt?** Fehlt der Beleg, ist das ein eigener Befund.
   - **diachron:** veraltet, veraltend, Neologismus; Erstbeleg/Datierung.
   - **diastratisch/diaphasisch:** ugs., salopp, derb, Jugendsprache.
   - **diakonnotativ:** abwertend, scherzhaft.
5. **Herkunft:** Entlehnungsweg und Datierung nur nach etymologischem Wörterbuch (Pfeifer, Kluge). Populäre Erklärungen (z. B. „von den Hugenotten“) sind als **Volksetymologie-Verdacht** zu melden, solange kein Fachbeleg sie stützt.
6. **Negativbefunde sind Befunde:** Führen erreichbare Rang-1-Wörterbücher die Bedeutung nicht, steht das im Bericht („Grimm: Lemma vorhanden, Bedeutung ‚Bierglas‘ fehlt“). Dann gilt die nächstrangige gelesene Quelle als Beleg.

Grundlage: Belegprinzip und Arbeitsschritte nach Plate, _Historische Beleglexikographie heute_ (2005), S. 13 (gelesen). Die Markierungstypen folgen der üblichen diasystematischen Einteilung der Lexikografie (Hausmann 1989, HSK „Wörterbücher“; nicht selbst eingesehen).

## Was als „selbst gelesen“ zählt

| Zählt                                                             | Zählt NICHT                                                                                                             |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Seite im Browser oder per `curl` geöffnet, Text vor dir           | Suchergebnis-Zusammenfassung, Snippet                                                                                   |
| `WebFetch`-Ergebnis für **Inhalt** (Bedeutung, Genus, Markierung) | `WebFetch` für **wörtliche Zitate**: es fasst über ein kleines Modell zusammen. Wörtliche Zitate nur aus Browser/`curl` |
| Google-Books-Vorschau mit sichtbarer Seite                        | „Pfeifer laut Wiktionary“: das ist Wiktionary                                                                           |
|                                                                   | Dein Vorwissen                                                                                                          |

Zitiert eine Sekundärquelle ein Fachwerk, öffne das Fachwerk. Gelingt das nicht: Sekundärquelle angeben, „Primärquelle nicht eingesehen“.

## Quellen-Rangfolge

1. **Historisch-wissenschaftliche Wörterbücher:** DWDS mit Pfeifer-Etymologie (`https://www.dwds.de/wb/etymwb/<Lemma>`), Grimm (DWB), Adelung, Campe, Wander (Sprichwörter), Mecklenburgisches Wb. (Nachbarmundart), alle außer DWDS über das Wörterbuchnetz.
2. **Fachliteratur und Sprachatlanten zum Berlinischen:**
   - Hans Meyer, _Der richtige Berliner in Wörtern und Redensarten_ (gemeinfrei, Scan ohne Textebene → **PDF lesen** mit Texterkennung): archive.org `derrichtigeberl01meyegoog` (1880), `derrichtigeberl00meyegoog` (1882), `derrichtigeberli05meyeuoft` (1904); PDF unter `https://archive.org/download/<id>/<id>.pdf`; alphabetisch, M ab etwa PDF-Seite 66 (1880).
     **Vorsicht Zirkel:** Viele Berliner-Schnauze-Einträge stammen aus Meyer. Übereinstimmung mit Meyer ist kein unabhängiger Beleg, nur die Bestätigung der Vorlage. Meyer dient (a) als Abschreibprüfung (Abweichung vom Eintrag = Befund) und (b) als datierter Beleg für Berliner Gebrauch um 1880.
   - Lasch, Schlobinski; Brandenburg-Berlinisches Wörterbuch (BBW: **nicht online**, nur Google-Books-Vorschau/Bibliothek).
   - Atlas zur deutschen Alltagssprache (`https://www.atlas-alltagssprache.de`, regionale Verbreitung der Gegenwart).
   - Aufsätze finden: OpenAlex-MCP (`mcp__claude_ai_OpenAlex__search_works`; `resolve_references` prüft, ob eine zitierte Literaturangabe existiert), wenn verbunden. Sonst `curl -s "https://api.openalex.org/works?search=<Begriffe>&per_page=10&select=display_name,publication_year,doi"` (ohne Key geteiltes Tagesbudget). OpenAlex findet Literatur, nicht den Beleg: den Text selbst öffnen.
3. **Gegenwartswörterbücher:** Duden online.
4. **Kollaborativ/populär:** Wiktionary, Wikipedia, berlin.de, Stadtmagazine. Nur als Wegweiser zu Primärquellen; als Beleg nur, wenn nichts anderes existiert, und dann als schwach markiert.

**Datierte Primärtexte** (Literatur, Zeitschriften, Zeitungen, Briefe mit Ort und Jahr) sind keine Rangstufe, sondern die Belege selbst: Sie belegen Verwendung, Zeit und Ort. Im Bericht als „Primärbeleg“ führen. Für eine Bedeutung reichen mehrere übereinstimmende Primärbelege; für eine regionale Markierung müssen sie überwiegend aus der Region stammen (ein Berliner Beleg macht ein Wort nicht berlinisch).

Widerspruch zwischen Quellen **derselben Zeit**: der höhere Rang gilt; gleichrangig: Status **widersprüchlich**, beide nennen. Unterscheiden sich Quellen verschiedener Zeit (Grimm 1885 kennt „Molle“ als Bierglas nicht, Duden heute schon), ist das Wortgeschichte, kein Widerspruch: für die heutige Bedeutung zählt die jüngere Quelle, die ältere geht als Datierung in den Bericht.

## Zugang

Sandbox: jede `curl`-Domain braucht `allowed_domains` (z. B. `api.woerterbuchnetz.de`, `www.duden.de`, `api.openalex.org`).

**Erst unterscheiden:** Antwortet der Host überhaupt? `curl -s -o /dev/null -m 15 -w '%{http_code}' <url>`.

- `000`/Timeout: zuerst den Orca-Browser (Stufe 3) versuchen, er geht über das Netz des Nutzers. Scheitert auch er: Host gerade nicht erreichbar (oft vorübergehend oder Drosselung nach vielen Abrufen). Keine weiteren Stufen; erst die anderen Quellen prüfen, **am Ende einmal erneut versuchen**. Scheitert auch das: unter „Nicht erreichbar“ mit Uhrzeit melden. Viele Abrufe beim selben Host nicht hintereinander abfeuern.
- `403`/Challenge-Seite/leeres Gerüst: Bot-Sperre → Leiter:

1. `curl` mit Browser-User-Agent (`-A "Mozilla/5.0 (X11; Linux x86_64) Firefox/146.0"`); PDFs nach `$TMPDIR` laden und nach **PDF lesen** (unten) verarbeiten.
2. `WebFetch`.
3. **Orca-Browser** (läuft in der Desktop-App des Nutzers, mit seinem Netz und einem echten Browser; hilft auch, wenn ein Host aus der Sandbox/WSL nur Timeouts liefert). Außerhalb der Sandbox ausführen, Tab danach schließen:
   ```bash
   page=$(orca-ide tab create --url "<url>" --json | jq -r .result.browserPageId)
   sleep 3
   orca-ide eval --page "$page" --expression "document.body.innerText" --json | jq -r .result.result
   orca-ide tab close --page "$page"
   ```
   Ersatz, wenn Orca nicht läuft: Chrome DevTools MCP (`new_page`, dann `evaluate_script` → `document.body.innerText`). Nicht das Playwright-Test-MCP (braucht ein Test-Setup).
4. Skill `agent-reach`: läuft in der Sandbox nicht (schreibt in seinen State-Ordner) und wird außerhalb vom Auto-Mode abgelehnt. Nur nutzen, wenn der Nutzer es freigibt.

**Wörterbuchnetz:** Lemma-Suche per API `https://api.woerterbuchnetz.de/open-api/dictionaries/<SIGLE>/lemmata/<Lemma>` (Sigeln: `DWB` Grimm, `Adelung`, `Campe`, `Wander`, `MeckWB`/`MeckWBN` Mecklenburgisch, `EtymWb` Pfeifer, `DWDSWB`; Vorsicht: `MWB` ist Mittelhochdeutsch; volle Liste `curl …/open-api/dictionaries`). Die Suche findet nur **exakte Lemmata**: Varianten mitsuchen (groß/klein, `ran`/`heran`, niederdeutsch `-maken`/`ranne-`, alte Schreibung wie `Kietz`); bei Komposita auch das Grundwort (`Reichstunke` → `Tunke`). Liefert `wbnetzlink` und `bookref` (Band,Seite,Zeile). Der Artikeltext steht nur auf der JS-Seite `wbnetzlink`: im Browser öffnen (Stufe 3), nicht per `WebFetch`.

**DWDS/Pfeifer:** Ein fehlendes Lemma liefert trotzdem HTTP 200 mit „kein Eintrag“. Den Text prüfen, nicht den Statuscode.

**Google Books:** Die API braucht einen Key; ohne Key ist das geteilte Kontingent sofort erschöpft (429), also nicht nutzen. Buchsuche und Vorschau im Orca-Browser (`https://www.google.com/search?tbm=bks&q=<Begriffe>`). Gemeinfreie Bücher mit Volltext: `https://books.google.de/books?id=<id>&pg=PA<Seite>&output=text` liefert den OCR-Text als `innerText`. Sonst steckt der Vorschautext im Seitenbild, `innerText` bleibt leer: mit `orca-ide screenshot` lesen. `curl` auf books.google.de wird mit 403 abgewiesen. Nur eine sichtbare Seite mit sichtbarem Text zählt als Beleg; Treffer ohne Vorschau sind Hinweise.

**archive.org** (ergiebig für Texte vor ca. 1930): Volltextsuche `https://archive.org/services/search/beta/page_production?service_backend=fts&user_query=<Begriff>`; Treffer sind Snippets, also Hinweise. Gemeinfreie Texte per `curl` als `https://archive.org/download/<id>/<id>_djvu.txt` lesen (Dateiname vorher über `https://archive.org/metadata/<id>` prüfen); Fraktur-OCR ist fehlerhaft, Zitate gegen das Seitenbild prüfen. Ausleihexemplare (401) und die Search-inside-API sind gesperrt: nicht versuchen, als „Hinweis ohne Belegkraft“ mit Fundstelle melden.

**Atlas zur deutschen Alltagssprache:** Die Seitensuche filtert nicht. Die Startseite listet alle Kartenlinks; deren Titel durchsuchen. Keine Karte zum Wort ist ein normaler Negativbefund.

**PDF lesen** (nie das ganze PDF in den Kontext laden):

1. Textebene mit Seitenmarken herausziehen, dann gezielt mit `grep -n`/`sed -n` lesen:
   ```bash
   pdftotext -layout in.pdf - | awk 'BEGIN{p=1;print "[S.1]"}{n=split($0,a,"\f");for(i=1;i<=n;i++){if(i>1){p++;print "[S." p "]"}print a[i]}}' > in.txt
   ```
2. Scan ohne Textebene (`pdftotext -f N -l N` liefert leere Seiten): Texterkennung lokal, nur für die nötigen Seiten (ca. 3 s pro Seite), dann Schritt 1 auf `ocr.pdf`:
   ```bash
   ocrmypdf -q -l deu+frk --skip-text --pages 60-75 in.pdf ocr.pdf
   ```
   `frk` = Fraktur (Texte vor ca. 1940). Typische Fehler: langes ſ → `j`/`f` („joffner“ = besoffner), `309` = zog, `fi` = sich. Bei alphabetischen Wörterbüchern erst ein paar Seiten erkennen, um die Buchstabenstrecke zu finden.
3. **Fundstelle = gedruckte Seitenzahl**, nicht die PDF-Seite (Meyer 1880: PDF-Seite 70 = S. 52). Druckseite im Seitenkopf ablesen.
4. Wörtliches Zitat aus erkanntem Text: vorher die Seite als Bild prüfen (`Read` mit `pages: "<N>"`). Erst dann zählt es als wörtlich.

Ersatz, falls poppler fehlt: `UV_CACHE_DIR=$TMPDIR/uv uv run --no-project --with pypdf python -I …` (nur Textebene). Nicht MarkItDown (verliert Seitengrenzen, Texterkennung nur über ein Cloud-LLM).

**Duden:** Betonung steht nur im HTML (`<u class="long-stress">` / `short-stress`); `WebFetch` verliert sie, also `curl` + Text suchen.

## Eintrag oder Vorschlag lesen

Bei einem Link zu `/admin/collections/suggestions/<id>` oder einer ausdrücklich genannten Vorschlags-ID zuerst `mcp__payload__findSuggestions` mit `id`, `depth: 0` und einer Feldauswahl verwenden. Lese `type`, `status` und die für den Vorschlag relevanten Inhaltsfelder. Namen und E-Mail-Adressen der Einsender bleiben außen vor.

- `word`: Prüfe `berlinerWord`, `translation`, `highdeutsch`, `example` und `sources`. Suche in `words` nach dem Lemma und Schreibvarianten, einschließlich Entwürfen. `similarWords` liefert Hinweise für die Suche.
- `example`, `fact`, `related`: Lade `targetWord` aus `words` und vergleiche den Vorschlag mit dem vorhandenen Inhalt. Prüfe bei `example` den Kontext von `text`, bei `fact` die Aussage in `text` samt `kind` und `sources`, bei `related` die Beziehung `relation` zu `relatedText`. Prüfe bei einer vorgeschlagenen Redewendung, ob der Text tatsächlich eine feste Wendung ist.

Bewerte Belege jeweils für die konkrete Bedeutung und für die regionale Markierung. Historische Fundstellen können die Verwendung belegen, auch wenn Wörterbücher das Lemma nicht führen. Ein Beleg für eine Verwendung an einem Ort genügt allein nicht für eine regionale Markierung.

Nenne im Bericht Vorschlags-ID, Typ und gegebenenfalls Zielwort. Schließe mit einer begründeten Empfehlung zum Übernehmen, Überarbeiten, Zurückstellen oder Ablehnen. Benenne bei Änderungen die betroffenen Felder.

Für einen Eintrag in `words`:

`mcp__payload__findWords` mit `id`, `depth: 0` und
`select: { berlinerisch: true, ipa: true, stress: true, article: true, translations: true, grammar: true, wordTypes: true, berolinismus: true, examples: true, facts: true, related: true, alternativeWords: true, learnMore: true, sources: true, derived: true }`.
Herkunft steht in `facts` mit `kind: "herkunft"`. `berolinismus: true` heißt: der Berliner Umgangssprache eigentümlicher Ausdruck (Duden, s. v. Berolinismus). Geprüft wird also, ob das Wort als **berlinisch** markiert belegt ist; „landschaftlich“ oder „norddeutsch“ allein reicht nicht. Leere Felder sind Befunde. Abgeleitete Felder (`derived.*`) werden nachgerechnet, nicht belegt: Silben, Laute, `wordComponents` (Zerlegung sprachlich sinnvoll?). Fehler dort getrennt als Fehler der automatischen Ableitung melden.

Zeitdruck ändert nichts an Rang, Belegprinzip oder Zugang. Fehlt Zeit, prüfe **weniger Felder vollständig** und setze den Rest auf „nicht geprüft“. Nicht verhandelbar auch unter Zeitdruck: Für die Markierung „berlinisch“ mindestens zwei Quellen außerhalb von Duden/DWDS versuchen. Gegenwartssprachliches Wort: Atlas zur deutschen Alltagssprache und OpenAlex. Veralteter oder historischer Ausdruck: datierte Primärtexte (archive.org, Google Books) und OpenAlex. Stützt sich „berlinisch“ nur auf Duden/DWDS, schreib das ins Ergebnis.

## Berichtsformat

```markdown
# Wortprüfung: <Wort> (words id <id> | suggestions id <id>, Typ <type>), <Datum>

## Ergebnis

<2–4 Sätze: Was ist falsch, was fehlt, ist das Wort als berlinisch belegt?>

## Befunde

| Feld                     | Im Eintrag/Vorschlag | Befund | Status | Belege |
| ------------------------ | -------------------- | ------ | ------ | ------ |
| Markierung (berlinisch?) | berolinismus: …      | …      | …      | [2]    |

Status: **belegt** (stimmt, Quelle gelesen, die nicht nur die Vorlage Meyer ist) · **korrigieren** (widerspricht gelesener Quelle, Vorschlag nennen) · **ergänzen** (leer/unvollständig, Ergänzung belegt) · **widersprüchlich** (gleichrangige Quellen uneins) · **unbelegt** (keine gelesene Quelle) · **nachgerechnet** (abgeleitetes Feld, stimmt) · **nicht geprüft** (Grund nennen)

## Quellen

[1] Text: „<Werk>, s. v. <Lemma>, <Band/Seite/Bedeutung>“ · URL: <url> · abgerufen <Datum> · Rang <1–4 | Primärbeleg> · gelesen über <curl|WebFetch|Browser|API>

## Negativbefunde

- <Wörterbuch>: Lemma <fehlt | vorhanden ohne Bedeutung X>

## Hinweise ohne Belegkraft

- <Snippet/Treffer ohne Vorschau>: <was er andeutet, wo man ihn lesen könnte (z. B. BBW Bd. 3, S. 587)>
- Hypothese (eigene Deutung ohne Quelle): <Deutung>. Gehört nur hierher, nie in die Befundtabelle.

## Nicht erreichbar

- <Quelle>: <Stufen + Fehler + Uhrzeit>

## Nicht geprüft

- <Quelle oder Feld>: <Grund>
```

Die Quellenzeilen passen zum Payload-Feld `sources` (`text` + `url`).

## Vor der Abgabe: Belegkontrolle

Gehe jede Zeile der Befundtabelle mit Status **belegt/korrigieren/ergänzen** durch: Steht die Aussage wirklich in der zitierten Quelle, an der genannten Stelle? Wenn du das nicht ohne erneutes Öffnen sagen kannst, öffne die Quelle erneut. Stimmt sie nicht: Status auf „unbelegt“.

## Red Flags

| Gedanke                                         | Realität                                                               |
| ----------------------------------------------- | ---------------------------------------------------------------------- |
| „Der Suchauszug sagt es ja schon.“              | Snippet ≠ Beleg. Öffnen oder „unbelegt“.                               |
| „Wiktionary nennt Kluge/Pfeifer, das reicht.“   | Dann ist Wiktionary die Quelle.                                        |
| „Steht im Duden, also ist es berlinisch.“       | Nur wenn Duden „berlinisch“ markiert. „landschaftlich“ ≠ berlinisch.   |
| „Die Hugenotten-Geschichte ist bekannt.“        | Bekannt ≠ belegt. Volksetymologie-Verdacht melden.                     |
| „Für Mundart-Quellen fehlt die Zeit.“           | Weniger Felder, dafür richtig; Rest „nicht geprüft“.                   |
| „Meyer bestätigt den Eintrag.“                  | Der Eintrag stammt oft aus Meyer: Zirkel. Unabhängige Quelle nötig.    |
| „Grimm kennt die Bedeutung nicht, also falsch.“ | Andere Zeit, kein Widerspruch. Heutige Bedeutung nach jüngerer Quelle. |
| „Das weiß ich doch.“                            | Vorwissen ist kein Beleg.                                              |
| „Ich schreib die Korrektur gleich in Payload.“  | Nur Bericht. Payload-MCP = Production.                                 |
