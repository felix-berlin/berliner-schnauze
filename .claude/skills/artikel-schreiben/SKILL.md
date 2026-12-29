---
name: artikel-schreiben
description: Use when writing, extending or rewriting a Berliner Schnauze magazine article (Payload `posts`), from a topic, research notes or an existing draft. Triggers on "schreib einen Artikel", "Magazinartikel", "Beitrag fürs Magazin", "Lesefluss verbessern", "klingt starr", "was hat der Leser davon".
---

# Magazinartikel schreiben

Der Artikel erzählt dem Leser etwas über Berlin. Er berichtet nicht über die Recherche. Belegt zu sein ist die Voraussetzung für einen Satz, nicht der Grund für ihn.

## Ablauf

1. **Küchenzuruf:** höchstens zwei Sätze, die der Leser am nächsten Tag weitererzählt. Sie bestimmen Titel und Einstieg. Gibt der Stoff keinen her, erst weiter recherchieren oder das Thema enger fassen.
2. **Auswahl:** Jeder Fund bekommt eine Zeile `Fund | Was erzählt der Leser davon weiter? | Was hat das mit dem Küchenzuruf zu tun?`. Ist eine Spalte leer, kommt der Fund nicht in den Text, egal wie mühsam oder lustig er war. Weggelassenes nennst du dem Nutzer im Bericht. Fehlen zu einem Fund Titel oder Fundstelle, trägst du sie nach. Geht das nicht, markierst du die Lücke in der Quellenliste und meldest sie dem Nutzer; so geht der Artikel nicht live.
3. **Gliederung:** die Zwischenüberschriften in einer Reihe, dazwischen je ein „aber“ oder „deshalb“. Passt nur „und dann“, umstellen oder streichen.
4. **REQUIRED:** [stil.md](stil.md) lesen, dann schreiben. Ältere Artikel sind keine Stilvorlage.
5. **Als Leser lesen**, ohne Quellen daneben. Fragt man nach einem Absatz „Und?“, fliegt er raus. Klingt ein Abschnitt nach Lexikon, bekommt er Haltung (Abschnitt „Dosis“ in `stil.md`).
6. **Absatzenden zählen:** Schreib den letzten Satz jedes Absatzes in eine Liste, dahinter `I` (Information) oder `S` (Spruch, Vergleich, Kommentar). Fertig ist der Text, wenn höchstens jeder dritte Absatz `S` hat und nie zwei nacheinander. Der allerletzte Satz des Artikels zählt nicht mit. Vorher ziehst du den Witz in die Wortwahl eines früheren Satzes oder streichst ihn.
7. **REQUIRED SUB-SKILL:** `humanizer:humanizer` über den Text. `stil.md` hat Vorrang, Tatsachen und Fußnoten bleiben unverändert.
8. **REQUIRED SUB-SKILL:** `text-pruefung` über den fertigen Text, auch nach jeder Umformulierung einer Tatsache.
9. **Entwurf ins CMS.** Live geht er nur, wenn der Nutzer es ausdrücklich sagt.

## So sieht der Text aus

| Teil               | Form                                                                                                                                                                       |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Titel              | Nennt das konkrete Ding und lässt eine Frage offen, die der Text beantwortet                                                                                               |
| Einstieg           | Die überraschende Tatsache selbst, im ersten Satz: „Der Mann, der zur Ikone Berlins wurde, war gar kein Berliner.“                                                         |
| Absatz             | Ein Gedanke, konkret erzählt, mit Haltung in der Wortwahl                                                                                                                  |
| Trockener Spruch   | Drei bis fünf im ganzen Artikel, an wechselnden Stellen: mitten im Absatz, als Nebensatz, mal am Ende                                                                      |
| Übergang           | Knüpft inhaltlich an den letzten Absatz an: „Wer so lange feiert, braucht was im Magen.“                                                                                   |
| Person             | Mit Namen, wenn der Absatz von ihr handelt. Sonst steht ihre Rolle im Text („zwei Sprachforscher“) und der Name in der Quellenliste                                        |
| Ausschmückung      | Vergleich oder Kommentar. Alles, was man nachprüfen könnte (Zeit, Grund, Menge, „einziger“), steht so in einer Quelle                                                      |
| Zitat              | Ein Wortlaut, der für sich spricht. Sonst in eigenen Worten                                                                                                                |
| Unsicheres         | Ein Satz über die Sache: „Ob das stimmt, weiß keiner.“ Nur wenn die Sache selbst belegt ist, sonst fällt der Fund weg. Quellen, Archive und Suche kommen im Text nicht vor |
| Strittige Herkunft | Ist die Frage selbst das Thema, erzählt der Absatz den Streit: Was glauben die einen, was spricht dagegen?                                                                 |
| Unglück, Tote      | Nüchtern, ohne Pointe                                                                                                                                                      |
| Schluss            | Zwei, drei Sätze, die den Leser entlassen: der letzte neue Gedanke oder was er jetzt tun oder sagen kann. Keine Überschrift „Fazit“                                        |

## Beispiel

Fund: Eine Chronik vermerkt zur Neujahrsnacht 1883 „Belagerungszustand“, ohne Erklärung.

- ❌ „In der Neujahrsnacht 1883, so eine Chronik, herrschte in Berlin ‚der Belagerungszustand‘.“ Klingt nach viel, erzählt nichts.
- ✅ Weglassen. Der Abschnitt endet mit den Spottnamen für den Zylinder.

Lücke: Herkunft eines Streichs nicht gefunden.

- ❌ „Wer den Streich erfunden hat, habe ich nicht herausgefunden.“
- ✅ Weglassen. Der Streich ist auch ohne Erfinder komisch.

## Aufbau im CMS (`posts`)

- Kein H1 im `content`: Titel und `excerpt` setzt die Seite selbst. `publishedAt` selbst setzen.
- Fußnoten sind Links `[n]` auf `#quelle-n`, gezählt nach dem ersten Auftreten im Text. Am Ende H2 „Quellen“ mit nummerierter Liste, daraus baut die Seite den Quellenteil.
- Das erste Vorkommen eines Worts mit veröffentlichtem Eintrag verlinkt auf `/wort/<slug>/`.
- Einzelne Stellen ändern mit `replaceText`, Bilder mit `addPostImages`, Bildprompt in `docs/design/magazin-bilder/STYLE.md`.
- Fällt eine Quelle weg, Fußnoten und Liste neu nummerieren und danach abgleichen.
