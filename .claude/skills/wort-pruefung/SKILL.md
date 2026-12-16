---
name: wort-pruefung
description: Use when a Berliner Schnauze word entry (Payload `words`) needs a linguistic or scholarly check — meaning, translation, etymology, regional marking (berlinisch?), facts, IPA, stress, grammar, examples, related words — or when someone asks whether a word's content is correct, belegt, sourced or wissenschaftlich haltbar. Triggers on "prüf das Wort", "sprachwissenschaftlich prüfen", "Linguist", "stimmt die Herkunft", "ist das wirklich berlinisch", "Belege für", "Quellen zum Wort".
argument-hint: "<Wort oder words-id> [weitere …]"
---

# Wortprüfung (sprachwissenschaftlich, nur Bericht)

Ein Wort-Eintrag wird so geprüft, wie Lexikografen einen Wörterbuchartikel erarbeiten: aus nachprüfbaren Belegen, nicht aus Sprachgefühl. Ergebnis ist **nur ein Bericht**; nichts in Payload schreiben (das Payload-MCP zeigt standardmäßig auf Production).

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

Grundlage: Belegprinzip und Arbeitsschritte nach Plate, *Historische Beleglexikographie heute* (2005), S. 13 (gelesen). Die Markierungstypen folgen der üblichen diasystematischen Einteilung der Lexikografie (Hausmann 1989, HSK „Wörterbücher“; nicht selbst eingesehen).

## Was als „selbst gelesen“ zählt

| Zählt | Zählt NICHT |
|---|---|
| Seite im Browser oder per `curl` geöffnet, Text vor dir | Suchergebnis-Zusammenfassung, Snippet |
| `WebFetch`-Ergebnis für **Inhalt** (Bedeutung, Genus, Markierung) | `WebFetch` für **wörtliche Zitate**: es fasst über ein kleines Modell zusammen. Wörtliche Zitate nur aus Browser/`curl` |
| Google-Books-Vorschau mit sichtbarer Seite | „Pfeifer laut Wiktionary“: das ist Wiktionary |
| | Dein Vorwissen |

Zitiert eine Sekundärquelle ein Fachwerk, öffne das Fachwerk. Gelingt das nicht: Sekundärquelle angeben, „Primärquelle nicht eingesehen“.

## Quellen-Rangfolge

1. **Historisch-wissenschaftliche Wörterbücher:** DWDS mit Pfeifer-Etymologie (`https://www.dwds.de/wb/etymwb/<Lemma>`), Grimm (DWB), Adelung, Campe, Wander (Sprichwörter), Mecklenburgisches Wb. (Nachbarmundart), alle außer DWDS über das Wörterbuchnetz.
2. **Fachliteratur und Sprachatlanten zum Berlinischen:** Lasch, Schlobinski, Brandenburg-Berlinisches Wörterbuch (BBW: **nicht online**, nur Google-Books-Vorschau/Bibliothek), Atlas zur deutschen Alltagssprache (`https://www.atlas-alltagssprache.de`, regionale Verbreitung). Aufsätze finden: OpenAlex `curl -s "https://api.openalex.org/works?search=<Begriffe>&per_page=10&select=display_name,publication_year,doi"`.
3. **Gegenwartswörterbücher:** Duden online.
4. **Kollaborativ/populär:** Wiktionary, Wikipedia, berlin.de, Stadtmagazine. Nur als Wegweiser zu Primärquellen; als Beleg nur, wenn nichts anderes existiert, und dann als schwach markiert.

Widerspruch zwischen Quellen: der höhere Rang gilt. Gleichrangig: Status **widersprüchlich**, beide nennen.

## Zugang

Sandbox: jede `curl`-Domain braucht `allowed_domains` (z. B. `api.woerterbuchnetz.de`, `www.duden.de`, `api.openalex.org`).

**Erst unterscheiden:** Antwortet der Host überhaupt? `curl -s -o /dev/null -m 15 -w '%{http_code}' <url>`.
- `000`/Timeout: zuerst den Orca-Browser (Stufe 3) versuchen, er geht über das Netz des Nutzers. Scheitert auch er: Host gerade nicht erreichbar (oft vorübergehend oder Drosselung nach vielen Abrufen). Keine weiteren Stufen; erst die anderen Quellen prüfen, **am Ende einmal erneut versuchen**. Scheitert auch das: unter „Nicht erreichbar“ mit Uhrzeit melden. Viele Abrufe beim selben Host nicht hintereinander abfeuern.
- `403`/Challenge-Seite/leeres Gerüst: Bot-Sperre → Leiter:

1. `curl` mit Browser-User-Agent (`-A "Mozilla/5.0 (X11; Linux x86_64) Firefox/146.0"`); PDFs nach `$TMPDIR` laden, Text mit `UV_CACHE_DIR=$TMPDIR/uv uv run --no-project --with pypdf python -I …`.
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

**Wörterbuchnetz:** Lemma-Suche per API `https://api.woerterbuchnetz.de/open-api/dictionaries/<SIGLE>/lemmata/<Lemma>` (Sigeln: `DWB` Grimm, `Adelung`, `Campe`, `Wander`, `MeckWB`/`MeckWBN` Mecklenburgisch, `EtymWb` Pfeifer, `DWDSWB`; Vorsicht: `MWB` ist Mittelhochdeutsch; volle Liste `curl …/open-api/dictionaries`). Liefert `wbnetzlink` und `bookref` (Band,Seite,Zeile). Der Artikeltext steht nur auf der JS-Seite `wbnetzlink`: im Browser öffnen (Stufe 3), nicht per `WebFetch`.

**Duden:** Betonung steht nur im HTML (`<u class="long-stress">` / `short-stress`); `WebFetch` verliert sie, also `curl` + Text suchen.

## Eintrag lesen

`mcp__payload__findWords` mit `id`, `depth: 0` und
`select: { berlinerisch: true, ipa: true, stress: true, article: true, translations: true, grammar: true, wordTypes: true, berolinismus: true, examples: true, facts: true, related: true, alternativeWords: true, learnMore: true, sources: true, derived: true }`.
Herkunft steht in `facts` mit `kind: "herkunft"`. `berolinismus: true` heißt: der Berliner Umgangssprache eigentümlicher Ausdruck (Duden, s. v. Berolinismus). Geprüft wird also, ob das Wort als **berlinisch** markiert belegt ist; „landschaftlich“ oder „norddeutsch“ allein reicht nicht. Leere Felder sind Befunde. Abgeleitete Felder (`derived.*`) werden nachgerechnet, nicht belegt: Silben, Laute, `wordComponents` (Zerlegung sprachlich sinnvoll?). Fehler dort getrennt als Fehler der automatischen Ableitung melden.

Zeitdruck ändert nichts an Rang, Belegprinzip oder Zugang. Fehlt Zeit, prüfe **weniger Felder vollständig** und setze den Rest auf „nicht geprüft“. Nicht verhandelbar auch unter Zeitdruck: Für die Markierung „berlinisch“ mindestens den Atlas zur deutschen Alltagssprache und eine OpenAlex-Suche versuchen. Stützt sich „berlinisch“ nur auf Duden/DWDS, schreib das ins Ergebnis.

## Berichtsformat

```markdown
# Wortprüfung: <Wort> (words id <id>), <Datum>

## Ergebnis
<2–4 Sätze: Was ist falsch, was fehlt, ist das Wort als berlinisch belegt?>

## Befunde
| Feld | Im Eintrag | Befund | Status | Belege |
|---|---|---|---|---|
| Markierung (berlinisch?) | berolinismus: … | … | … | [2] |

Status: **belegt** (stimmt, Quelle gelesen) · **korrigieren** (widerspricht gelesener Quelle, Vorschlag nennen) · **ergänzen** (leer/unvollständig, Ergänzung belegt) · **widersprüchlich** (gleichrangige Quellen uneins) · **unbelegt** (keine gelesene Quelle) · **nachgerechnet** (abgeleitetes Feld, stimmt) · **nicht geprüft** (Grund nennen)

## Quellen
[1] Text: „<Werk>, s. v. <Lemma>, <Band/Seite/Bedeutung>“ · URL: <url> · abgerufen <Datum> · Rang <1–4> · gelesen über <curl|WebFetch|Browser|API>

## Negativbefunde
- <Wörterbuch>: Lemma <fehlt | vorhanden ohne Bedeutung X>

## Nicht erreichbar
- <Quelle>: <Stufen + Fehler + Uhrzeit>

## Nicht geprüft
- <Quelle oder Feld>: <Grund>
```

Die Quellenzeilen passen zum Payload-Feld `sources` (`text` + `url`).

## Vor der Abgabe: Belegkontrolle

Gehe jede Zeile der Befundtabelle mit Status **belegt/korrigieren/ergänzen** durch: Steht die Aussage wirklich in der zitierten Quelle, an der genannten Stelle? Wenn du das nicht ohne erneutes Öffnen sagen kannst, öffne die Quelle erneut. Stimmt sie nicht: Status auf „unbelegt“.

## Red Flags

| Gedanke | Realität |
|---|---|
| „Der Suchauszug sagt es ja schon.“ | Snippet ≠ Beleg. Öffnen oder „unbelegt“. |
| „Wiktionary nennt Kluge/Pfeifer, das reicht.“ | Dann ist Wiktionary die Quelle. |
| „Steht im Duden, also ist es berlinisch.“ | Nur wenn Duden „berlinisch“ markiert. „landschaftlich“ ≠ berlinisch. |
| „Die Hugenotten-Geschichte ist bekannt.“ | Bekannt ≠ belegt. Volksetymologie-Verdacht melden. |
| „Für Mundart-Quellen fehlt die Zeit.“ | Weniger Felder, dafür richtig; Rest „nicht geprüft“. |
| „Das weiß ich doch.“ | Vorwissen ist kein Beleg. |
| „Ich schreib die Korrektur gleich in Payload.“ | Nur Bericht. Payload-MCP = Production. |
