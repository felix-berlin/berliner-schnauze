---
name: wort-pruefung
description: Use when a Berliner Schnauze word entry (Payload `words`) or submission (Payload `suggestions`) needs a linguistic or scholarly check — meaning, translation, etymology, regional marking (berlinisch?), dating, facts, IPA, stress, grammar, examples, related words — or when someone asks whether a word's content is correct, belegt, sourced or wissenschaftlich haltbar. Triggers on "prüf das Wort", "sprachwissenschaftlich prüfen", "Linguist", "stimmt die Herkunft", "ist das wirklich berlinisch", "Belege für", "Quellen zum Wort".
argument-hint: "<Wort, words-ID oder Vorschlagslink> [weitere …]"
---

# Wortprüfung (sprachwissenschaftlich, nur Bericht)

Prüfe Wörter und Vorschläge anhand nachprüfbarer Belege. Ergebnis ist **nur ein Bericht**. Verwende ausschließlich lesende Payload-Tools; das Payload-MCP zeigt standardmäßig auf Production. Abrufwege, Endpunkte, Korpora und PDF/OCR: [zugang.md](zugang.md).

**Belegprinzip:** Eine Aussage zählt nur mit einer Fundstelle, die du **selbst gesehen** hast (Seite, Spalte, Lemma, Bedeutungsnummer oder Beleg-ID) und die genau diese Aussage trägt. Alles andere ist „unbelegt“ oder „nicht ausreichend belegt“, egal wie plausibel.

## Was zählt

| Zählt                                                         | Zählt nicht                                                                  |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Text, den du per `curl`, Browser oder Seitenbild vor dir hast | Suchauszug, Snippet, Treffer ohne Vorschau                                   |
| Wörtliches Zitat aus diesem Text                              | `WebFetch`-Ausgabe (Modellzusammenfassung): nur zum Finden                   |
| Sekundärquelle, ausdrücklich als indirekt gekennzeichnet      | „Pfeifer laut Wiktionary“ als Pfeifer-Beleg                                  |
| Korpusbefund mit Korpus, Stand, Anfrage, Filter, Beleg-IDs    | Bloße Trefferzahl                                                            |
|                                                               | Dein Vorwissen; Übereinstimmung mit der eigenen Vorlage (Meyer, siehe unten) |

Abschriften, Nachdrucke und Neuauflagen desselben Texts zählen als **eine** Quelle.

## Methode

Grundlage ist die historische Beleglexikografie (Plate, _Historische Beleglexikographie heute_, 2005, S. 23: Belege sammeln, Hilfsmittel abgleichen, Belege zu Gebrauchstypen gruppieren, auswählen, Lücken nachexzerpieren). Plates Pflichtliste gilt dem Mittelhochdeutschen; die Quellenauswahl hier ist eine eigene Anpassung an das Berlinische.

1. **Belege sammeln** je Frage, nicht pauschal: Bedeutung, Region, Zeit, Herkunft, Aussprache, Grammatik.
2. **Gebrauchstypen bilden:** Belege mit gleichem Gebrauch zu Lesarten gruppieren. Die Bedeutung folgt aus den Belegen, nicht aus einer einzelnen Definition. Kontexte prüfen: echte Verwendung oder bloße Erwähnung, Zitat, Dublette?
3. **Regional einordnen**, je Lesart, Zeitraum und Register getrennt, mit genau einer von drei Aussagen:
   - **in Berlin bezeugt:** Belege aus Berlin vorhanden. Druckort, erzählter Ort und Herkunft der Sprechenden unterscheiden.
   - **für Berlin charakteristisch:** nur mit ausdrücklicher regionaler Fachmarkierung (Wörterbuch markiert „berlinisch“) oder belastbarem Vergleich (gleiche Zeiträume und Textsorten in Berlin, Brandenburg und Vergleichsregionen; Rohzahlen und Treffer pro Million Wörter oder Variantenanteile; konkurrierende Varianten mitgezählt).
   - **auch andernorts:** Belege aus anderen Regionen in gleicher Lesart.

   Ohne Vergleich nur Vorkommen attestieren. Dünne Basis: offenlassen. Exklusivität wird nie verlangt und nie behauptet.

4. **Datieren:** je Ausgabe und Lesart den frühesten **geprüften positiven** Nachweis nennen. Textdatum, Nachdruck und fortlaufende Verwendung trennen. Fehlen in einer Quelle datiert keinen Wandel („Meyer 1880 hat nur ‚Mulde‘“ heißt nicht, dass „Bierglas“ später entstand).
5. **Herkunft** nur nach etymologischen Wörterbüchern oder Fachstudien. Ursprungssprache, Vermittlersprache und Datierung trennen. Ohne Fachbeleg: „Herkunft unbelegt“. „Volksetymologie“ nur, wenn eine Quelle die Umdeutung belegt.
6. **Aussprache** (IPA, Betonung): Standardlautung nach Wörterbuch; eine Berliner Lautung nur mit regionaler Lautbeschreibung oder Tonaufnahme (Herkunft, Jahr, Sprechsituation, Zeitmarke).
7. **Negativbefunde** mit Suchraum: welches Werk, welche Lemmata und Varianten, welche Treffer geöffnet.

**Quellen gewichten**, nicht nach starrem Rang: nach Belegzeit, Lesart, Ort, Register, Datengrundlage, Unabhängigkeit und Fachzuständigkeit. Ein mecklenburgisches Wörterbuch entscheidet keine Berliner Verteilung; ein Gegenwartswörterbuch keine historische Datierung. Alle substanziellen Gegenbelege nennen. Nicht auflösbare Widersprüche als **widersprüchlich** kennzeichnen.

Typische Quellen je Frage (Abruf in [zugang.md](zugang.md)):

| Frage                   | Quellen                                                                                                                                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bedeutung, Grammatik    | DWDS, Duden, Grimm/Adelung/Campe (historisch), datierte Primärtexte                                                                                                                                                    |
| Berlinisch (Gegenwart)  | DWDS-Regionalkorpus (Subareal Berlin + Vergleich), DeReKo, Atlas zur deutschen Alltagssprache (wahrgenommene Ortsüblichkeit aus freiwilliger Befragung; Runde, Frage, Legende prüfen; fehlender Punkt ≠ Nichtgebrauch) |
| Berlinisch (historisch) | Meyer, _Der richtige Berliner_; Brandenburg-Berlinisches Wörterbuch (nicht online); Deutsches Textarchiv, archive.org, Google Books                                                                                    |
| Herkunft                | Pfeifer (DWDS), Kluge, Fachstudien (OpenAlex findet Literatur, belegt aber nichts)                                                                                                                                     |
| Aussprache              | Duden/DWDS (Standard); regionalsprache.de, Tonkorpora (regional)                                                                                                                                                       |

Wiktionary, Wikipedia, berlin.de und Stadtmagazine sind Wegweiser zu Quellen, kein Beleg.

**Meyer-Zirkel:** Viele Berliner-Schnauze-Einträge stammen aus Meyer. Übereinstimmung mit Meyer bestätigt nur die Vorlage. Meyer dient als Abschreibprüfung (Abweichung = Befund) und als datierter Beleg für Berliner Gebrauch um 1880. Für „belegt“ zusätzlich eine unabhängige Quelle.

## Eintrag oder Vorschlag lesen

**Vorschlag** (Link `/admin/collections/suggestions/<id>` oder Vorschlags-ID): `mcp__payload__findSuggestions` mit `id`, `depth: 0`, Feldauswahl ohne Namen und E-Mail der Einsender.

- `word`: `berlinerWord`, `translation`, `example`, `sources`. In `words` nach Lemma und Varianten suchen, auch Entwürfe (`draft: true`); `similarWords` sind IDs, gezielt auflösen. `berolinismus` gibt es hier nicht: die regionale Einordnung ist ein Vorschlag des Berichts.
- `example`: `text` und `highdeutsch` gegen das `targetWord`.
- `fact`: `text`, `kind`, `sources` gegen das `targetWord`.
- `related`: `relation` zu `relatedText`; bei Redewendungen prüfen, ob es eine feste Wendung ist.
- Fehlt `targetWord`: zurückstellen.

**Eintrag:** `mcp__payload__findWords` mit `id`, `depth: 0`, `select: { berlinerisch, ipa, stress, article, translations, grammar, wordTypes, berolinismus, examples, facts, related, alternativeWords, learnMore, sources, derived }` (jeweils `true`). IDs in `wordTypes`, `related.word`, `grammar.diminutive` gezielt auflösen. Herkunft steht in `facts` mit `kind: "herkunft"`; `facts[].sources` gelten pro Fakt. `berolinismus: true` = „der Berliner Umgangssprache eigentümlicher Ausdruck“ (Duden, s. v. Berolinismus), also die Stufe **für Berlin charakteristisch**. Optionale leere Felder nur bemängeln, wenn sie für das Wort anwendbar sind.

**Abgeleitete Felder** (`derived`) werden nachgerechnet, nicht belegt: `decomposition` ist die Kompositazerlegung (sprachlich prüfen). `wordComponents` sind Suchsuffixe („Pinsel“ findet „Bierpinsel“), keine Wortbestandteile: nicht bewerten. Vokal- und Konsonantenzahl zählen Buchstaben, die Silbenzahl kommt aus der Silbentrennung; Abweichungen zur Lautung sind kein Rechenfehler.

Zeitdruck ändert nichts am Belegprinzip. Fehlt Zeit, prüfe weniger Fragen vollständig und setze den Rest auf „nicht geprüft“. Für jede regionale Aussage gilt Schritt 3 auch unter Zeitdruck; ohne Vergleich bleibt es bei „in Berlin bezeugt“.

## Berichtsformat

```markdown
# Wortprüfung: <Wort> (words id <id> | suggestions id <id>, Typ <type>, Zielwort <id>), <Datum>

## Ergebnis

<2–4 Sätze: Was ist falsch, was fehlt, regionale Einordnung je Lesart.>

## Empfehlung

<übernehmen | überarbeiten | zurückstellen | ablehnen> – Begründung; betroffene Felder mit vorgeschlagenem Wert.

## Befunde

| Feld/Frage | Im Eintrag/Vorschlag | Befund | Status | Belege |
| ---------- | -------------------- | ------ | ------ | ------ |

Status: **belegt** · **korrigieren** (Vorschlag nennen) · **ergänzen** (Wert nennen) · **widersprüchlich** · **nicht ausreichend belegt** · **unbelegt** · **nachgerechnet** · **nicht geprüft** (Grund)

## Regionale Einordnung

| Lesart | Zeitraum/Register | Einordnung | Grundlage (Belege, Vergleich, Zahlen) |
| ------ | ----------------- | ---------- | ------------------------------------- |

## Quellen

[1] <Werk/Korpus>, <Ausgabe/Jahr>, s. v. <Lemma>, <gedruckte Seite/Spalte/Bedeutung | Korpusstand, Anfrage, Filter, Beleg-ID> · <URL> · abgerufen <Datum> · <direkt | indirekt über …> · gelesen über <curl|Browser|Seitenbild|API>

## Negativbefunde

- <Werk>: gesucht <Lemmata, Varianten>, geöffnet <Treffer>, Ergebnis

## Hinweise ohne Belegkraft

- <Snippet/Treffer ohne Vorschau>: <was er andeutet, wo lesbar>
- Hypothese: <eigene Deutung ohne Quelle>

## Nicht erreichbar / nicht geprüft

- <Quelle oder Frage>: <Grund, Uhrzeit>
```

Für eine Übernahme ins Payload-Feld `sources`: höchstens 3 Zeilen, je `text` (max. 200 Zeichen) und/oder `url` (max. 500, nur http/https).

## Vor der Abgabe: Belegkontrolle

Prüfe jede Tatsachenbehauptung im **ganzen** Bericht (Ergebnis, Empfehlung, Befunde, Einordnung): Hat sie eine Fundstelle oder verweist sie auf eine geprüfte Befundzeile? Trägt die Fundstelle genau diese Aussage? Wenn du das nicht ohne erneutes Öffnen sagen kannst, öffne die Quelle erneut. Sonst: „nicht ausreichend belegt“.

## Red Flags

| Gedanke                                                       | Realität                                                                     |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| „Steht im Suchauszug / im WebFetch-Ergebnis.“                 | Finden ≠ belegen. Selbst öffnen.                                             |
| „Ein Berliner Beleg, also berlinisch.“                        | Nur „in Berlin bezeugt“. Charakteristisch braucht Markierung oder Vergleich. |
| „Meyer bestätigt den Eintrag.“                                | Oft die Vorlage: Zirkel. Unabhängige Quelle nötig.                           |
| „Quelle X kennt die Bedeutung nicht, also jünger/falsch.“     | Fehlen datiert nichts.                                                       |
| „Die Herkunftsgeschichte ist unbelegt, also Volksetymologie.“ | Nur „Herkunft unbelegt“.                                                     |
| „Ich schreib die Korrektur gleich in Payload.“                | Nur Bericht. Payload-MCP = Production.                                       |
