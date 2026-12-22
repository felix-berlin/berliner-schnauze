# Unterstützen v1: Entscheidungen (22. Dezember 2026)

Gehen der SPEC vor, wo sie abweichen.

## Offene Punkte aus SPEC Abschnitt L

1. Kosten: Felix trägt sie im Admin ein. Testdaten sind erfunden.
2. Projektstart: Datum des ersten Git-Commits, 22. Januar 2022 (Vorgabe von `projectStart`), auf der Seite mit Tag, Monat und Jahr.
3. Ko-fi: monatliche Unterstützung ist an, „auch monatlich“ bleibt.
4. „Gut zu wissen“: Texte übernehmen, mit `TODO(spenden):` zum späteren Prüfen.
5. 4 € bleibt vorausgewählt.
6. „’ne Schrippe 1 €“ bleibt.
7. KI-Bild wird nicht gekennzeichnet.

## Adresse (ersetzt „Die Adresse bleibt `/spenden`“)

- Die Seite liegt unter `/unterstuetzen`; überall, wo SPEC und PROMPT `/spenden` sagen, ist `/unterstuetzen` gemeint.
- `/spenden` leitet dauerhaft (301) auf `/unterstuetzen` um, `#krypto` bleibt erreichbar.
- Interne Links, Sitemap, `llms.txt`, Menü-Icon, Seeds und Tests auf `/unterstuetzen` umstellen: `pages/unterstuetzen.astro`, `tests/e2e/support.spec.ts`.
- Menüeinträge aus dem CMS stellt Felix nach dem Deployment im Admin um.

## Verwaltung in Payload (ersetzt SPEC K, soweit abweichend)

- Neues Global `support-page` („Spendenseite“): alle sichtbaren Seitentexte (Überschriften, Unterzeilen, Einleitung, Beträge mit Namen, „Ohne Geld helfen“, Fragen und Antworten, Schlusssatz, SEO-Titel und -Beschreibung), Bild hoch und quer mit Bildunterschrift und Alt-Text, `costs`, `costsAsOf`, `projectStart`.
- `company` behält Dienste und Adressen. Jede Zeile in `platforms` bekommt freiwillig `subtitle` und `primary`.
- Der Dienst mit `primary` ist der große Knopf, ohne Markierung der mit Host `paypal.me`. Beträge erscheinen nur, wenn der Hauptdienst PayPal ist.
- Annahme: Ein leeres Feld zeigt den Text aus der SPEC. Knopf-Mikrotexte, `aria-label`s, Fehlermeldungen und die Ziele der Links bleiben im Code.
- `donationHighlights` wird nicht mehr gelesen (wie SPEC K).

## Umsetzung

- Vorhandene Komponenten wiederverwenden oder anpassen, statt neue zu bauen.
- Vor jeder Frontend-Aufgabe den Skill `modern-web-guidance` nutzen.

## Dateien zusätzlich zu SPEC Abschnitt N

`_site-footer.scss`, `payloadSite.test.ts`, `payload/src/seed/e2e.ts`, `payload/src/seed/siteData.ts`, das neue Global unter `payload/src/globals/`, `payload.config.ts`, `lib/mcpPublish.ts`, `hooks/cacheStamp.ts`, die zugehörigen Payload-Tests, alle Stellen mit dem Link `/spenden` samt ihren Tests und Fixtures, die Konfiguration der Weiterleitung und `.claude/rules/payload-globals.md`.

## Zusätzlich geänderte Dateien

- `website/package.json`, `pnpm-lock.yaml`: jsQR als Dev-Abhängigkeit (freigegeben).
- `payload/src/lib/supportPage.ts` mit Export in `payload/package.json`: Standardtexte.
- `website/src/lib/support.ts`, `website/src/services/payload/supportPage.ts`: Logik und Datenzugriff.
- `website/src/styles/base/_forced-colors.scss`: verlangt von SPEC J.
- `website/src/styles/objects/_dot-ground.scss` (neu, aus `_vorschlag-page.scss`) und `pages/wort-vorschlagen.astro`: gemeinsamer Punkte-Hintergrund.
- `website/src/styles/mixins/_surfaces.scss`: ungenutztes Mixin `paper-chip` entfernt.
