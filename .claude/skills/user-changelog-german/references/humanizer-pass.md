# Humanizer-Pass für User-Changelogs

Gilt für jeden neu geschriebenen Entwurf (Modi `latest`, Versionsnummer, `aufholen`), nicht für `update`. Warum: Die Release-Notes leben von der Ich-Erzähler-Authentizität, ein einziger generisch klingender Absatz kippt den ganzen Eintrag.

## Ablauf

1. Entwurf fertig schreiben, aber noch nicht speichern.
2. `humanizer:humanizer` auf den Entwurf anwenden. Text im Embedded-Modus übergeben (nur den fertigen Text zurück), **mit** `title` und `description`. Im Datei-Modus lässt das Plugin YAML-Metadaten unverändert, beide Felder würden sonst nie geprüft.
3. Ergebnis gegen die Tabelle unten abgleichen, in die Entwurfsdatei schreiben, die Prüfbefehle aus der SKILL.md laufen lassen, dann mit `writeChangelog` speichern.

Das Plugin ist repoweit in `.claude/settings.json` eingetragen und wird dort aktuell gehalten. Eine lokale Kopie der Regeln gibt es bewusst nicht.

Die Muster sind englisch beschrieben. Die Strukturmuster (Gegensatz "nicht X, sondern Y", Ein-Satz-Schlusszeilen, Dreierreihen, Warm-up-Sätze) gelten laut Plugin in jeder Sprache und werden aufs Deutsche übertragen. Die englischen Wortlisten (§10, §12) greifen im Deutschen nicht.

## Wo das Plugin gegen dieses Format arbeitet

Bedingung und Entscheidung, damit nichts verhandelbar bleibt:

| Das Plugin will                                                                                      | Entscheidung hier                                                                                                                                                                                   |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trennlinien `---` zwischen Abschnitten entfernen (§20)                                               | Linien bleiben. Alle Einträge haben sie, sie sind Layout (die Seite zeigt sie als Trennlinie).                                                                                                      |
| Vage Stellen mit einem "wahren Detail" füllen, in persönlichen Texten eine Reaktion ergänzen (4.0.0) | Ein Detail bleibt nur, wenn es in CHANGELOG.md, PR oder Code steht. Eine Meinung oder ein Gefühl ("hat mich genervt") bleibt nur, wenn die Quelle oder Felix sie liefert. Alles andere fliegt raus. |
| Passiv in "you"-Sätze drehen (§11)                                                                   | Ich-Form oder unpersönlich ("lässt sich", "gibt es"). Ein "du" oder "wir" aus dem Pass wird abgelehnt.                                                                                              |
| Striche zulassen, wenn eine Schreibprobe sie nutzt (§8)                                              | Keine `—`/`–`, auch nicht im `title`. Eine Schreibprobe ändert daran nichts.                                                                                                                        |
| Eine Wendung aus der Denglish-Liste oder ein Fragment flaggen                                        | Steht das Wort unter "Sprache & Ton" in der SKILL.md, bleibt es. Ein unvollständiger Satz bleibt, wenn er ein Faktum der Quelle trägt.                                                              |

Umgekehrt gilt: Der Pass darf keine Funktion verschlucken und keine Aussage ändern. Fehlt nach dem Pass ein Punkt aus CHANGELOG.md, wird er zurückgeholt.

## Sprach-Tics über Einträge hinweg

Vor dem Schreiben die letzten 2–3 Einträge überfliegen (`findChangelogs` für die Versionen, dann `readChangelog`). Steht eine Wendung ("ehrlich gesagt", "hat mich genervt", "war überfällig") dort schon, wird eine andere gewählt. Ein Mensch wiederholt sich mal, aber nicht in jedem Release mit derselben Phrase.

## Passt ohne Anpassung

Rückblick aufs Vorherige ist in Release Notes erlaubt (§25), "Vorher ging X nicht" ist also kein Tell. Die Regeln gegen Bold-Labels (§19), Emojis und Schlusssätze entsprechen den Konventionen dieses Skills.

## Fallback ohne Plugin

Warm-up-Satz unter Überschriften streichen, keine erzwungenen Dreierreihen, Strich-Fragmente zu ganzen Sätzen machen, Werbedeutsch ("blitzschnell", "nahtlos") durch konkrete Aussagen ersetzen, keinen generisch-positiven Schlusssatz, Satzlängen mischen.
