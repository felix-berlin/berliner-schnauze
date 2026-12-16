---
name: text-pruefung
description: Use when a whole Berliner Schnauze text — a magazine post (Payload `posts`), a page (`pages`), a Thema (`themen`) or a pasted draft — needs a fact check or scholarly check before publishing, rather than a single word entry. Triggers on "prüf den Beitrag", "Magazinbeitrag prüfen", "Faktencheck", "stimmt das alles im Artikel", "Quellen im Text prüfen", "kann der Beitrag so raus".
argument-hint: "<posts-ID, Slug, Link oder Text>"
---

# Textprüfung (Faktencheck, nur Bericht)

Prüfe jede Tatsachenbehauptung eines Texts gegen Fundstellen. Ergebnis ist **nur ein Bericht**; nur lesende Payload-Tools, das Payload-MCP zeigt auf Production.

**Gilt aus `wort-pruefung` unverändert** (dort lesen, `.claude/skills/wort-pruefung/SKILL.md`): Belegprinzip, Tabelle „Was zählt“, Meyer-Zirkel, Regionalstufen (Methode Schritt 3), Herkunft nur nach Fachquelle (Schritt 5), Belegkontrolle vor der Abgabe. Abrufwege, Abrufleiter, Korpora, PDF: `.claude/skills/wort-pruefung/zugang.md`.

## Text lesen

`mcp__payload__findPosts` mit `id`, `draft: true`, `depth: 0`, `select: { title: true, excerpt: true, teaserZitat: true, teaserIpa: true, content: true, _status: true }`. `content` ist Lexical-JSON: Text steht in `text` der Kindknoten. Fußnoten verlinken auf `#quelle-N`, die Quellenliste steht am Textende. Bei `pages`/`themen` dasselbe mit dem passenden find-Tool.

**Absatznummer:** Textknoten in `root.children` (Absatz, Überschrift, Liste, Zitat) ohne H1 durchzählen; Bilder und Linien nicht. Überschrift als `Ü<n>`, sonst `A<n>`. Ein langer Beitrag landet als Datei statt im Kontext: stückweise mit `jq`/`grep` lesen.

## Ablauf

1. **Aussageliste** zuerst, vor jeder Recherche: jeder Satz mit Tatsachengehalt (Zahl, Datum, Name, Zitat, Herkunft, „typisch berlinisch“, Superlativ, Kausalbehauptung) als eigene Zeile mit Absatznummer und wörtlichem Auszug, auch ohne Fußnote. Wertungen und Überleitungen nicht. Überschriften, Titel, `excerpt` und `teaserZitat` gehören dazu; ist der `excerpt` eine Kopie eines Absatzes, nur ein Vermerk in „Hinweise“.
2. **Fußnotentreue:** Trägt die zitierte Quelle genau diesen Satz? Öffnen, Stelle zitieren. „Steht nicht in der Quelle“ erst, nachdem du sie ganz gelesen hast.
3. **Richtigkeit:** Ist die Aussage belegt? Wenn die Fußnote auf einen Wegweiser zeigt (Wikipedia, Wiktionary, berlin.de, Stadtmagazin, Blog, Wiki) oder fehlt: die Primär- oder Fachquelle suchen und öffnen. Eine Agenturmeldung in mehreren Zeitungen ist eine Quelle. Aussagen mit Datumsbezug („steht im Duden“) gegen den heutigen Stand prüfen.
4. **Berliner Wörter im Text:** jedes zitierte Berliner Wort (Lexeme, keine Verschleifungen wie „uffm“) mit `mcp__payload__findWords`, `draft: true`, abgleichen: erst `where` `berlinerisch` `equals`, ohne Treffer `contains` und die Treffer lesen (findet auch Wendungen und fremde Teilstrings). Prüfen: Schreibung immer; Bedeutung, Herkunft, Lautung dort, wo der Text sie behauptet. Abweichung oder fehlender Eintrag ist ein Befund mit „Wort mit `/wort-pruefung` prüfen“; die Wortmethode hier nicht wiederholen. Hat das Wort einen veröffentlichten Eintrag, muss das erste Vorkommen auf `/wort/<slug>/` verlinken; fehlt der Link, ist das ein Befund.
5. **Interne Links** auf Beiträge (`/magazin/<slug>`) oder Wörter (`/wort/<slug>`; Links auf die CMS-Domain schreibt die Website auf relative Pfade um): Ziel existiert und ist **veröffentlicht** (`findPosts`/`findWords` nach `slug`, `_status`)? Bei veröffentlichten Texten zusätzlich live per `scripts/prod-curl.sh -I <url>` (nur GET/HEAD; braucht Infisical, außerhalb der Sandbox). Selbstverweise melden.
6. **Nicht erreichbar** erst nach der ganzen Abrufleiter aus `zugang.md` (inklusive Wayback und Browser) und einem zweiten Versuch am Ende, mit Uhrzeit. Ist die Aussage schon über eine Fachquelle geprüft, darf die Fußnote ungeöffnet bleiben: „nicht versucht (durch Q<n> ersetzt)“.

Fehlt Zeit: zuerst die Aussagen prüfen, die eine Überschrift oder einen Abschnitt tragen, dann Superlative, Zahlen, Zitate; den Rest auf „nicht geprüft“ (Grund). Die Liste selbst bleibt vollständig.

## Berichtsformat

```markdown
# Textprüfung: <Titel> (posts id <id>, <Status>), <Datum>

## Ergebnis

<2–4 Sätze: Was ist falsch, was ungeprüft, kann der Text so raus.>

## Empfehlung

<veröffentlichen | überarbeiten | zurückstellen> – Begründung.

## Aussagen

| #   | Abs. | Aussage (wörtlich) | Fußnote | Fußnote trägt? | Richtigkeit | Status | Belege | Vorschlag |
| --- | ---- | ------------------ | ------- | -------------- | ----------- | ------ | ------ | --------- |

Fußnote trägt?: ja · teilweise (was fehlt) · nein · keine Fußnote · Quelle nicht erreichbar
Richtigkeit: unabhängig belegt · nur Wegweiser · teilweise · überholt (galt bis …) · widerspricht Abs. <n> · widerspricht Fachquelle · widersprüchlich (Quellen) · unbelegt · falsch
Status: **ok** · **korrigieren** (Text nennen) · **Beleg ersetzen** · **abschwächen** · **nicht geprüft** (Grund)
Belege: Prüfquelle `Q<n>` plus kurzes wörtliches Zitat der tragenden Stelle.

## Berliner Wörter

| Wort im Text | words-Eintrag (id) | Abweichung | Hinweis |
| ------------ | ------------------ | ---------- | ------- |

## Quellenliste des Texts

| [N] | Quelle | erreichbar (ja/nein/nicht versucht) | Art (primär/Fach/Wegweiser/Dublette von …) | im Text benutzt |
| --- | ------ | ----------------------------------- | ------------------------------------------ | --------------- |

## Quellen der Prüfung

[Q1] <Format wie in wort-pruefung; Q-Nummern, damit sie nicht mit den [N] des Texts kollidieren>

## Nicht erreichbar / nicht geprüft

- <Quelle oder Aussage #>: <Grund, Uhrzeit, versuchte Stufen der Abrufleiter>
```

Redaktionelles (Stil, Länge, Teaser) nur als kurze Liste unter „Hinweise“, getrennt von den Fakten.

## Red Flags

| Gedanke                                         | Realität                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------- |
| „Die Fußnote passt, also belegt.“               | Fußnotentreue ≠ Richtigkeit. Wikipedia-Fußnote = nur Wegweiser.     |
| „Sätze ohne Fußnote sind Sache des Autors.“     | Sie stehen in der Aussageliste und bekommen einen Status.           |
| „Grob 30 Aussagen, die wichtigen prüfe ich.“    | Erst die vollständige Liste, dann Auswahl mit „nicht geprüft“.      |
| „Quelle lädt nicht, Zeit drängt.“               | Ganze Abrufleiter oder „nicht geprüft“ mit versuchten Stufen.       |
| „Steht nicht in der Quelle.“                    | Ganze Seite gelesen? Ein Negativbefund braucht den vollen Text.     |
| „Das Berliner Wort im Text wird schon stimmen.“ | Mit dem eigenen `words`-Eintrag abgleichen; Widerspruch ist Befund. |
