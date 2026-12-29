---
name: social-media-post
description: Use when a Berliner Schnauze magazine article (Payload `posts`) or a user changelog (Payload `changelogs`) should be announced on social media, for the Berliner Schnauze channels or Felix's personal developer profiles. Triggers on "Social-Media-Post", "Post für den Artikel", "Post für Bluesky/Mastodon/Facebook/Instagram/LinkedIn", "Post für mein Profil", "bewirb den Artikel", "teil das Update".
argument-hint: "[brand|personal] <Artikel-id/-Slug oder Version> [Plattformen]"
---

# Social-Media-Post

Ein Post trägt **eine** Sache aus der Quelle, in einer Stimme, die man wiedererkennt. Ergebnis sind fertige Texte zum Kopieren. Veröffentlichen macht Felix.

## Modus

| Modus      | Wer redet                            | Kanäle ohne weitere Angabe                                          |
| ---------- | ------------------------------------ | ------------------------------------------------------------------- |
| `brand`    | die App, zu Berlin-Fans              | Bluesky, Mastodon, Facebook (Profile: `findCompany`, `socialMedia`) |
| `personal` | Felix als Entwickler, zu Entwicklern | Bluesky/X, Mastodon, LinkedIn                                       |

Andere Plattformen kommen nur dazu, wenn Felix sie nennt; „alle“ heißt: alle Kanäle der Zeile. Fehlt der Modus: Artikel → `brand`, Changelog → nachfragen.

## Quelle

|               | Magazinartikel                                                                   | Changelog                                                                                                                                   |
| ------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lesen**     | `findPosts` mit `id` (oder `where` auf `slug`), Live-Fassung                     | `readChangelog({ version })`; `personal` zusätzlich `git log v<alt>..v<neu>` und die PRs daraus (`gh pr view <nr>`), dort steht die Technik |
| **Status**    | `_status: "published"`, sonst nachfragen                                         | `status: "published"`, sonst nachfragen                                                                                                     |
| **Aufhänger** | die eine Tatsache, die man am nächsten Tag weitererzählt. Meist der erste Absatz | die eine Sache, die ein Nutzer merkt. Bei mehreren Versionen die größte                                                                     |
| **Link**      | `https://berliner-schnauze.wtf/magazin/<slug>`                                   | `brand`: Seite der Funktion, sonst wie `personal`: `https://berliner-schnauze.wtf/changelog/<version>`                                      |
| **Bild**      | `featuredImage` per `findMedia`: `url` und `alt`                                 | Vorschlag für einen Screenshot mit Alt-Text                                                                                                 |

Links ohne Schrägstrich am Ende. Vor der Abgabe prüfen, ob die Seite antwortet: `scripts/prod-curl.sh -I <url>` (außerhalb der Sandbox). Fehlt ein Tool in der Session, Felix Bescheid geben.

## Aufbau

1. **Erster Satz:** der Aufhänger selbst, mit dem konkreten Ding darin.
2. **Mitte:** was man dazu wissen muss. Bei einem Artikel höchstens ein zweiter Fund, der Rest bleibt für den Artikel. Bei einem Changelog, was jetzt geht.
3. **Schluss:** ein kurzer, trockener Satz und der Link.

Jede Zahl, jedes Datum und jede Behauptung steht so in der Quelle oder ist gerade live auf der Website geprüft, mit derselben Einschränkung („soll“, „vielleicht“). Zitate wörtlich. Geht es um Verletzte oder Tote, bleibt der Satz nüchtern und hochdeutsch.

**Sagt der Post, was heute erlaubt oder verboten ist, steht die geltende Ausnahme im selben Post** („außer in den drei Verbotszonen“). Passt sie nicht mehr hinein, fällt die Aussage über heute weg.

## Stimme `brand`

Trocken, direkt, warm. Die App stellt hin, sie wirbt nicht. Sie sagt „ick“ oder „du“ oder bleibt unpersönlich, denn dahinter steht eine Person und keine Redaktion.

**Dialekt dosieren:** Schreib den Post zuerst komplett auf Hochdeutsch. Dann tausch pro Satz **höchstens zwei** Wörter gegen Berlinerisch (nu, ooch, dit, wat, ick, nüscht, jibt, kiek, 'n). Namen, Zahlen und Fachwörter bleiben hochdeutsch.

> ❌ Fuffzig Taler Strafe für eene Silvesterrakete. So hat sich dit der Soldatenkönig jedacht, und heute is ausjerechnet Silvester die Ausnahme.
>
> ❌ Das Magazin ist online: spannende Artikel zu Geschichte und Herkunft der Berliner Schnauze. Guck rein!
>
> ✅ Heinrich Zille, für viele der Berliner schlechthin, kam aus Radeburg bei Dresden. Hat ihm hier nüscht jeschadet.
>
> ✅ Sätze kannste jetzt ooch eintippen. Steht der Satz nirgends, schlägt die Suche jedes Wort einzeln nach.

## Stimme `personal`

Ich-Form, trocken, Denglish wo es passt („shipped“, „buggy“). Einstieg mit „Shipped:“ oder „Gebaut:“, dann ein technisches Detail in Klartext, mit Zahl aus Commit oder PR.

Aufwand, Ärger, Stolz und Gelerntes kommen von Felix. Hat er nichts dazu gesagt, steht im Post nur, was gebaut wurde, und unter den Posts eine Frage an ihn: „Was hat dich daran genervt oder überrascht?“

> ✅ Shipped: Die Suche nimmt jetzt ganze Sätze. Dabei Orama gegen MiniSearch getauscht, der Chunk der Such-Engine ging von 24 auf 7 KB gzip.

## Plattformen

| Plattform     | Länge                                              | Form                                                                                          |
| ------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **Bluesky**   | 300, Link voll gezählt                             | ein Gedanke, Link. `personal` auch als Thread, höchstens 3                                    |
| **Mastodon**  | 500, Link zählt 23                                 | wie Bluesky, ein Satz mehr. 2 bis 3 Hashtags in der letzten Zeile, `#BerlinerSchnauze` zuerst |
| **Facebook**  | 2 kurze Absätze                                    | Link im Text, keine Hashtags                                                                  |
| **X**         | 280, Link zählt 23                                 | Text von Bluesky                                                                              |
| **Instagram** | 2.200, die ersten 125 Zeichen tragen den Aufhänger | Text von Facebook, statt Link „Link in der Bio“ (setzt Felix), höchstens 5 Hashtags           |
| **LinkedIn**  | 3.000, die ersten 140 Zeichen tragen den Aufhänger | normale Absätze, 2 bis 3 Punkte, 3 Hashtags. `brand` hier hochdeutsch                         |

**Bild immer selbst hochladen.** Vorschau-Bots sehen wegen Anubis nur die allgemeine Karte der Website, nicht das Bild des Artikels (so entschieden im komodo-Repo).

## Prüfen

1. **REQUIRED SUB-SKILL:** `humanizer:humanizer` über jeden Post, die englischen Muster sinngemäß auf Deutsch. Dialekt, Denglish und Fragmente bleiben.
2. Jeden Post als Datei ins Scratchpad und zählen:

```bash
python3 -c "import re,sys
for f in sys.argv[1:]:
  t=open(f).read().strip(); print(f, len(t), 'voll,', len(re.sub(r'https?://\S+','x'*23,t)), 'mit Link=23, Striche:', len(re.findall('[—–]',t)))" *.txt
```

Striche: 0. Zu lang: einen Gedanken streichen.

3. `brand`: Dialektwörter je Satz zählen, höchstens zwei. Kein „wir“, „uns“, „unser“.
4. Jede Tatsache noch einmal neben die Quelle halten.

## Abgabe

```markdown
**Bild für alle:** <url> | **Alt-Text:** <alt>
**Wann:** <nur bei Anlass: Datum, spätester sinnvoller Zeitpunkt, Grund>

### <Plattform> (<Zeichen nach der Zählweise der Plattform>)

<Post im Codeblock>

**Offen:** <Fragen an Felix, sonst weglassen>
```
