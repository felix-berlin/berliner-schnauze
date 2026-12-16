# Matomo: Tracking-Lücken schließen

## Ziel und Warum

Felix will die Seite anhand von Matomo-Daten verbessern. Die Prioritäten kommen aus dem SEO-Audit vom 9.12.2026 (`~/seo-audits/berliner-schnauze.wtf-2026-12-09-v2/`). Fast der ganze organische Traffic landet auf Wortseiten, die Position ist nach dem Core Update gefallen, und 36 % der Impressionen sind „bedeutung“-Anfragen. Das Tracking soll drei Fragen beantworten:

1. **Hilft eine Wortseite den Besuchern, die dort landen?** Nutzen sie Aussprache, weitere Bedeutungen, verwandte Wörter, Geschichten oder die Ergänzen-Funktion?
2. **Was suchen Leute, und finden sie es?** Welcher Treffer an welcher Position wird geklickt, welche Filter und Sortierungen werden genutzt, was sucht man auf der Startseite?
3. **Wo gehen Leute verloren?** 404-Aufrufe samt Herkunft, Lesetiefe im Magazin.

**Ziele**

- Etwa 20 neue Events nach der Liste unten, über das vorhandene `trackEvent` / `setMatomoSearch` (`website/src/utils/analytics.ts`).
- Die Suche auf der Startseite wird als Site Search gezählt.
- 404-Aufrufe sind in Matomo mit Pfad und Herkunft sichtbar.
- Eine Liste der Matomo-Ziele (Goals), die Felix in der Matomo-Oberfläche anlegt.

**Nicht-Ziele**

- Kein automatisches Erfassen jedes Klicks (Ansatz B), keine kostenpflichtigen Plugins (Heatmaps, Form/Media Analytics, Ansatz C).
- Keine Änderung an Cookies, Consent oder Datenschutzerklärung: weiter cookielos, `disableBrowserFeatureDetection`, keine Kampagnenparameter.
- Ausgehende Links und Downloads: erfasst astro-matomo bereits (`enableLinkTracking`), nichts zu tun.
- Karten (`WordLineMap`, `BerlinAreaMap`), Einstellungen, PWA-Cache, Spiel-Unterseiten: nicht in diesem Projekt.
- Der Referrer-Verlust durch die Anubis-Challenge (Action Plan Punkt 15) liegt im Komodo-Repo und ist ein eigener Task. Bis er gelöst ist, lassen sich die neuen Events nicht nach „kam von Google“ filtern.

**Anti-Ziele**

- Freitext von Nutzern (Geschichten, Beiträge, Kommentare) landet nie in einem Event, nur Typ/Schlüssel.
- Kein Event, das beim Laden ohne Nutzeraktion feuert (verfälscht Absprungrate und Interaktionen pro Besuch).

## Ansätze

- **A. Gezielte Events entlang der drei Fragen** (gewählt): wenig Rauschen, stabile Namen, auswertbar, kein Datenschutz-Thema.
- B. Globaler Listener, der jeden Klick mit Button-/Linktext erfasst: deckt alles ab, aber die Namen ändern sich mit jedem Text, viel Rauschen. Verworfen.
- C. Matomo-Plugins (Heatmaps, Session-Aufzeichnung, Form/Media Analytics): kostenpflichtig, Session-Aufzeichnung passt nicht zum sparsamen, cookielosen Datenschutzversprechen. Verworfen.

Felix hat die Auswahl an Claude übergeben und A bestätigt.

## Event-Liste

Kategorien und Aktionen auf Englisch, wie die bestehenden (`Word Feedback`, `Search`, `Game`). Die Seiten-URL hängt Matomo selbst an jedes Event, deshalb steht im Namen nur, was die URL nicht verrät.

### Wortseite (Kategorie `Word`)

| Aktion                 | Name                                                                                              | Wert                           | Wo                                                                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `Audio played`         | Wort-ID, in Suchlisten der Slug                                                                   | –                              | `composable/useVoicePlayer.ts` `toggleVoice`, nur beim Start, nicht beim Stoppen. Deckt Wortseite, Mobile Bar und Suchtreffer ab  |
| `Meanings expanded`    | – (leer)                                                                                          | Anzahl verborgener Bedeutungen | `components/word/WordMeanings.vue`                                                                                                |
| `Internal link`        | `data-section` der umgebenden Sektion (`verwandt`, `herkunft` …, Wortkopf `kopf`, sonst `andere`) | –                              | ein delegierter Klick-Listener auf der Wortseite für `a[href^="/wort/"]`                                                          |
| `Contribute opened`    | Beitragstyp (`error`, `example`, `fact`, `related`, `story`)                                      | –                              | `stores/contribute.ts` `openContributeForm` (deckt Ergänzen-Knöpfe, „Stimmt wat nich?“ und „Jeschichte erzählen“ ab)              |
| `Contribute sent`      | Beitragstyp                                                                                       | –                              | `components/word/ContributeForm.vue`, nach erfolgreicher Antwort                                                                  |
| `Contribute cancelled` | Beitragstyp                                                                                       | –                              | `ContributeForm.vue` `cancel`                                                                                                     |
| `Story reply sent`     | –                                                                                                 | –                              | `components/word/StoryForm.vue` (Modus `reply`), nach erfolgreicher Antwort. Eine neue Geschichte ist `Contribute sent` / `story` |
| `Replies expanded`     | –                                                                                                 | Anzahl nachgeladener Antworten | `components/word/StoryReplies.vue`                                                                                                |
| `Story copied`         | –                                                                                                 | –                              | `components/word/StoryMenu.vue` `pick('copy')`                                                                                    |
| `Story reported`       | –                                                                                                 | –                              | `components/word/StoryForm.vue` (Modus `report`), nach erfolgreicher Antwort                                                      |

### Suche (Kategorie `Search`)

| Aktion                                      | Name                                    | Wert            | Wo                                                                                                                                                            |
| ------------------------------------------- | --------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Result clicked`                            | Slug                                    | Position (ab 1) | `components/search/HitRow.vue`, `QuickSearchList.vue`, Treffer in `home/HomeSearch.vue`                                                                       |
| `Filter changed`                            | `key:value` (z. B. `pos:verb`, `rhyme`) | –               | `components/search/FilterGroups.vue`, `ActiveFilters.vue` (Entfernen = `key:off`). Freitextfilter (`starts`, `ends`, `rhyme`) nur mit Schlüssel, ohne Eingabe |
| `Sort changed`                              | Sortierschlüssel                        | –               | `components/search/SortSelect.vue`                                                                                                                            |
| `Alphabet jump`                             | Buchstabe                               | –               | `components/search/AlphabetRegister.vue`                                                                                                                      |
| `AI search started` / `AI search dismissed` | –                                       | –               | `components/search/SemanticSearch.vue`                                                                                                                        |

Site Search: `home/HomeSearch.vue` bekommt `useSearchTracking` wie `QuickSearchPanel.vue`, Kategorie `Home Search`. Suchen ohne Treffer zeigt Matomo dann von selbst im Bericht „Suchbegriffe ohne Ergebnis“.

### Startseite (Kategorie `Home`)

| Aktion                                     | Name          | Wo                               |
| ------------------------------------------ | ------------- | -------------------------------- |
| `Fresh list tab`                           | Tab-Schlüssel | `components/home/FreshLists.vue` |
| `Bon teaser answered` / `Bon teaser reset` | `yes` / `no`  | `components/home/BonTeaser.vue`  |

### Magazin (Kategorie `Magazin`)

| Aktion             | Name                    | Wo                                                                            |
| ------------------ | ----------------------- | ----------------------------------------------------------------------------- |
| `Section expanded` | Überschrift der Sektion | `utils/magazinArticle.ts` `expand` (nur Nutzerklick, nicht `beforematch`)     |
| `Read to end`      | Artikel-Slug            | Sentinel am Ende von `ArticleBody`, `IntersectionObserver`, einmal pro Aufruf |

### Fehler (Kategorie `Error`)

| Aktion | Name                                         | Wo                                                                                  |
| ------ | -------------------------------------------- | ----------------------------------------------------------------------------------- |
| `404`  | `<Pfad> <- <Referrer-Pfad oder extern/leer>` | Script in `pages/404.astro`; greift auch, wenn eine andere Seite hierher umschreibt |

Der Referrer wird nur als Pfad (eigene Seite) bzw. `extern`/`direkt` übernommen, keine fremden URLs mit Query.

## Matomo-Ziele (manuell in der Oberfläche)

Event-basierte Ziele, Abgleich über Kategorie + Aktion:

- Wort vorgeschlagen: `Form` / `Send`
- Beitrag gesendet: `Word` / `Contribute sent`
- Geschichte gesendet: `Word` / `Contribute sent`, Name `story`
- Anki gekauft: `Anki` / `Purchase Full`
- Push aktiviert: `App` / `Push subscription enabled`

Die Liste kommt zusätzlich nach `docs/claude/` als Tracking-Übersicht (siehe unten).

## Für den Umsetzer offen

- Eine Übersicht aller Events (bestehend + neu) als `docs/claude/website-tracking.md`, damit künftige Änderungen die Namen nicht brechen. Format frei, eine Tabelle reicht.
- Ob der Wortseiten-Listener für `Internal link` in einem bestehenden Wortseiten-Script sitzt oder ein eigenes bekommt: nach dem, was dort schon läuft (`initMobileBar`, `initContributeTriggers`).
- Genaue Namen der Beitragstypen und Sektions-IDs: so übernehmen, wie sie im Code heißen.
- Jedes neue Event bekommt einen Unit-Test, der `window._paq` prüft (Muster: bestehende Tests in `website/src/tests/unit/`).
