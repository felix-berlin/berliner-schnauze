# Matomo-Events der Website

Alle Events laufen über `trackEvent(category, action, name, value?)` aus `website/src/utils/analytics.ts`, die Site Search über `useSearchTracking(category)` (`composable/useSearchTracking.ts`). Matomo hängt die Seiten-URL selbst an, deshalb steht im Namen nur, was die URL nicht verrät. Ausgehende Links und Downloads erfasst astro-matomo automatisch (`enableLinkTracking`). Hintergrund und Auswahl: `docs/superpowers/specs/2026-12-16-matomo-tracking-luecken-design.md`.

**Regeln:** Kein Freitext von Nutzern in einem Event (Geschichten, Beiträge, Filtereingaben). Kein Event ohne Nutzeraktion (Ausnahme: `Error / 404`, das den Aufruf beschreibt). Ein Event wird nur zusammen mit dieser Tabelle und dem passenden Matomo-Ziel umbenannt.

Pfade relativ zu `website/src/`.

| Kategorie | Aktion | Name | Wert | Datei |
|---|---|---|---|---|
| Word | Audio played | Wort-ID oder Stimmen-Schlüssel | – | `composable/useVoicePlayer.ts` |
| Word | Meanings expanded | – | Anzahl verborgener Bedeutungen | `components/word/WordMeanings.vue` |
| Word | Internal link | `data-section` (`verwandt`, `kopf` …, sonst `andere`) | – | `components/word/linkTracking.ts` |
| Word | Contribute opened | Formulartyp (`error`, `example`, `fact`, `related`, `story`) | – | `stores/contribute.ts` |
| Word | Contribute sent | Formulartyp | – | `components/word/ContributeForm.vue` (nur nach 2xx) |
| Word | Contribute cancelled | Formulartyp | – | `components/word/ContributeForm.vue` |
| Word | Story reply sent / Story reported | – | – | `components/word/StoryForm.vue` (nur nach 2xx) |
| Word | Replies expanded | – | Anzahl aufgedeckter Antworten | `components/word/StoryReplies.vue` |
| Word | Story copied | – | – | `components/word/StoryMenu.vue` |
| Word Feedback | reaction / usage | Reaktion bzw. Antwort | – | `utils/wordReaction.ts`, `components/word/WordPoll.vue`, `components/HomePoll.vue` |
| Word Copy / Word Copy Link / Word Share | Word copied / Word link copied / Word shared | `Word: <wort/slug>` | – | `components/word/WordActions.vue` |
| Lightbox | Opened / Slide switched | Image Gallery | – | `components/word/Lightbox.vue` |
| Search | Result clicked | Slug | Position ab 1 | `components/search/HitRow.vue`, `SearchApp.vue` (Enter), `QuickSearchPanel.vue`, `components/home/HomeSearch.vue` |
| Search | AI result clicked | Slug | Position ab 1 | `components/search/HitRow.vue` (`ai`), `SearchApp.vue` (Enter) |
| Search | Filter changed | `key:wert`, `key:off`, Freitextfilter nur `key`, `reset` | – | `components/search/SearchApp.vue` über `searchPatchEvents` |
| Search | Sort changed | Sortierschlüssel oder `off` | – | `components/search/SearchApp.vue` über `searchPatchEvents` |
| Search | Alphabet jump | Buchstabe | – | `components/search/SearchApp.vue` |
| Search | AI search started / AI search dismissed | – | – | `composable/useSemanticSearch.ts` |
| Search | AI feedback | `ja` / `nee` | – | `composable/useSemanticSearch.ts` |
| Search | Open Search Modal via Keyboard | Search Modal Opened via Keyboard | – | `components/search/QuickSearch.vue` |
| Site Search | Word Search / Home Search | Suchbegriff | Trefferzahl | `SearchApp.vue`, `QuickSearchPanel.vue` / `HomeSearch.vue` |
| Home | Fresh list tab | Tab-Schlüssel | – | `components/home/FreshLists.vue` |
| Home | Bon teaser answered / Bon teaser reset | `yes` / `no` / – | – | `components/home/BonTeaser.vue` |
| Magazin | Section expanded | Überschrift der Sektion | – | `utils/magazinArticle.ts` |
| Magazin | Read to end | Pfad | – | `utils/magazinArticle.ts` |
| Magazin Share | Link copied | Titel | – | `components/magazin/ArticleShare.vue` |
| Error | 404 | `<pfad> <- <eigener pfad / extern / direkt>` | – | `utils/notFoundEvent.ts`, `pages/404.astro` |
| Game | Game Started / Game Over / New Highscore / New Best Streak / Finish Failed | berliner-oder-nicht | Punkte bzw. Status | `composable/useBon.ts` |
| Game | Result Shared | berliner-oder-nicht | – | `components/games/BonResult.vue` |
| Form | Send | Word Suggestion | – | `components/SuggestWordForm.vue` |
| Anki | `data-track`-Aktionen, FAQ Open, Demo Flip, Demo Rate | laut Markup | – | `pages/anki.astro`, `components/anki/AnkiFlashcardDemo.vue` |
| Anki | Purchase Full | full-deck | Preis | `pages/anki/danke.astro` |
| Affiliate | Book clicked | Buchtitel | – | `lib/bookClickTracking.ts` |
| Donation | copy-address | Chain | – | `components/DonationWallets.vue` |
| App | PWA-, Push-, Install- und Benachrichtigungs-Events | PWA / PWA Prompt | – | `services/pwa.ts`, `stores/{pushSubscription,notificationPermission,installApp}.ts` |
| Color Mode | System / Dark Mode / Light Mode | Quelle | – | `components/ColorModePicker.vue` |
| Footer | click | Noch eens | – | `components/footer/FooterWordSign.vue` |
| Scroll to Top | Clicked | Scroll to Top Button | – | `components/ScrollToTop.vue` |

Dazu Content-Impressions (`data-track-content`) für Zufallswort-Links, Banner, Spielkarten und Menüeinträge.

## Matomo-Ziele

In der Matomo-Oberfläche als Event-Ziele anlegen (Abgleich auf Kategorie und Aktion):

| Ziel | Kategorie | Aktion | Name |
|---|---|---|---|
| Wort vorgeschlagen | Form | Send | – |
| Beitrag gesendet | Word | Contribute sent | – |
| Geschichte gesendet | Word | Contribute sent | `story` |
| Anki gekauft | Anki | Purchase Full | – |
| Push aktiviert | App | Push subscription enabled | – |
