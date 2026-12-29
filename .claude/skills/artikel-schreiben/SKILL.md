---
name: artikel-schreiben
description: Use when writing, extending or rewriting a Berliner Schnauze magazine article (Payload `posts`), from a topic, research notes or an existing draft. Triggers on "schreib einen Artikel", "Magazinartikel", "Beitrag fürs Magazin", "Lesefluss verbessern", "klingt starr", "was hat der Leser davon".
---

# Magazinartikel schreiben

Der Artikel erzählt dem Leser etwas über Berlin. Er berichtet nicht über die Recherche. Belegt zu sein ist die Voraussetzung für einen Satz, nicht der Grund für ihn.

## Ablauf

1. **Kern:** ein Satz, den der Leser am nächsten Tag weitererzählt. Er bestimmt Titel und Einstieg.
2. **Auswahl vor dem Schreiben:** Jeder Fund bekommt eine Zeile `Fund | Was erzählt der Leser davon weiter?`. Bleibt die zweite Spalte leer, kommt der Fund nicht in den Text, egal wie mühsam er war. Weggelassenes nennst du dem Nutzer im Bericht. Fehlen zu einem Fund Titel oder Fundstelle, erst nachtragen, dann verwenden.
3. **Schreiben** nach der Tabelle unten. Ton: zwei veröffentlichte Artikel lesen (`mcp__payload__findPosts`), Anrede „du“.
4. **Als Leser lesen**, ohne Quellen daneben. Jeder Absatz erklärt, erzählt oder bringt zum Lachen. Fragt man nach einem Absatz „Und?“, fliegt er raus.
5. **REQUIRED SUB-SKILL:** `text-pruefung` über den fertigen Text, auch nach jeder Umformulierung einer Tatsache.
6. **Entwurf ins CMS.** Live geht er nur, wenn der Nutzer es ausdrücklich sagt.

## So sieht der Text aus

| Teil               | Form                                                                                                                                                                       |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Einstieg           | Die überraschende Tatsache selbst, im ersten Satz: „Der Mann, der zur Ikone Berlins wurde, war gar kein Berliner.“                                                         |
| Absatz             | Ein Gedanke mit einem konkreten Bild, einer Szene oder einer Pointe                                                                                                        |
| Übergang           | Knüpft inhaltlich an den letzten Absatz an: „Wer so lange feiert, braucht was im Magen.“                                                                                   |
| Person             | Mit Namen, wenn der Absatz von ihr handelt. Sonst steht ihre Rolle im Text („zwei Sprachforscher“) und der Name in der Quellenliste                                        |
| Ausschmückung      | Vergleich, Kommentar, Witz. Alles, was man nachprüfen könnte (Zeit, Grund, Menge, „einziger“), steht so in einer Quelle                                                    |
| Zitat              | Ein Wortlaut, der für sich spricht. Sonst in eigenen Worten                                                                                                                |
| Unsicheres         | Ein Satz über die Sache: „Ob das stimmt, weiß keiner.“ Nur wenn die Sache selbst belegt ist, sonst fällt der Fund weg. Quellen, Archive und Suche kommen im Text nicht vor |
| Strittige Herkunft | Ist die Frage selbst das Thema, erzählt der Absatz den Streit: Was glauben die einen, was spricht dagegen?                                                                 |
| Unglück, Tote      | Nüchtern, ohne Pointe                                                                                                                                                      |
| Schluss            | Ein neuer Gedanke oder das, was der Leser jetzt tun kann. Die Pointe vom Einstieg ist da schon verbraucht                                                                  |

## Beispiel

Fund: Eine Chronik vermerkt zur Neujahrsnacht 1883 „Belagerungszustand“, ohne Erklärung.

- ❌ „In der Neujahrsnacht 1883, so eine Chronik, herrschte in Berlin ‚der Belagerungszustand‘.“ Klingt nach viel, erzählt nichts.
- ✅ Weglassen. Der Abschnitt endet mit den Spottnamen für den Zylinder.

Lücke: Herkunft eines Streichs nicht gefunden.

- ❌ „Wer den Streich erfunden hat, habe ich nicht herausgefunden.“
- ✅ „Von wem der Streich stammt? Da hält sich Berlin bedeckt, wahrscheinlich aus gutem Grund.“

## Aufbau im CMS (`posts`)

- Kein H1 im `content`: Titel und `excerpt` setzt die Seite selbst. `publishedAt` selbst setzen.
- Fußnoten sind Links `[n]` auf `#quelle-n`, gezählt nach dem ersten Auftreten im Text. Am Ende H2 „Quellen“ mit nummerierter Liste, daraus baut die Seite den Quellenteil.
- Das erste Vorkommen eines Worts mit veröffentlichtem Eintrag verlinkt auf `/wort/<slug>/`.
- Einzelne Stellen ändern mit `replaceText`, Bilder mit `addPostImages`, Bildprompt in `docs/design/magazin-bilder/STYLE.md`.
- Fällt eine Quelle weg, Fußnoten und Liste neu nummerieren und danach abgleichen.
