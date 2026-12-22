# Anki v1: Entscheidungen (22. Dezember 2026)

Gehen der SPEC vor, wo sie abweichen.

## Offene Punkte aus SPEC Abschnitt L

1. Die vier Tokens sind freigegeben: `color.warm.flashcard` (`#ffffff` / `#3a4550`), `flashcard-edge` (`grey.100` / `#5d6975`), `stack` (`#ffffff` / `#5d6975`), `stack-edge` (`#bfae97` / `#2e363f`). Das inaktive Fach nutzt `--color-surface-field`.
2. Alle Seitentexte sind im Global `anki` pflegbar (SPEC K).
3. Übungskarten wie bisher: zufällig aus allen Wörtern mit Übersetzung und Beispiel.
4. AnkiWeb: geprüft, Decks lassen sich nicht direkt in AnkiWeb laden (https://docs.ankiweb.net/getting-started.html). Der Text bleibt.
5. `/anki/danke` auf kleines „du“ angleichen.
6. „Berliner oder nich?“ bleibt, der SEO-Titel der Spielseite wird nicht geändert.
7. Das KI-Bild wird nicht gekennzeichnet.

## Umsetzung

- Vor jeder Frontend-Aufgabe den Skill `modern-web-guidance` nutzen.
- Vorhandene Komponenten wiederverwenden, wo es sinnvoll ist: `o-dot-ground`, Brotkrumen und `BreadcrumbList` von `/unterstuetzen`, `components/accordion` (`AnkiFaq.vue` bleibt), `c-button`, `createToastNotify`, `c-footer-callout`.
- `c-button`: `outline` überschreibt die Maße von `xl`, deshalb `--button-padding` und `--button-font-size` am Elternteil setzen. Radius 4 bei `primary` über `soft`.
- Ziffern in Fira Sans über das vorhandene `--font-ziffern`.
- Links mitten in CMS-Texten werden mit `[…]` markiert, die Ziele stehen im Code.
- Platzhalter gelten auch in den FAQ.
- E2E: `anki.spec.ts` neu.

## Dateien zusätzlich zu SPEC Abschnitt N

`payload/src/lib/ankiPage.ts` mit Export in `payload/package.json`, `payload/tests/` zum Global, `website/CLAUDE.md`, `website/src/styles/base/_forced-colors.scss` (SPEC J), `website/astro.config.mjs` (nur Kommentar zu `--font-ziffern`), `website/src/pages/anki/danke.astro` mit `_anki-thanks.scss` falls nötig, `website/src/tests/e2e/anki.spec.ts`, neue Unit-Tests zur Seite.
