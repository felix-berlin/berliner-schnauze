# Vorschaubilder „Nahaufnahme“: Entscheidungen

Umsetzung: `website/src/services/ogImage.ts`, Routen in `website/src/pages/og/`.

- **Takumi 2.24.1 statt 2.24.2:** 2.24.2 war bei der Umsetzung jünger als die Mindestalter-Sperre von pnpm (24 h). Renovate zieht nach.
- **Kein Bild-Cache auf der Platte mehr:** Ein Bild kostet rund 10 ms, gespeichert wären es bei allen Wörtern rund 1,5 GB. `OG_CACHE_DIR`, das Volume `ogcache` und der Worker-Thread sind entfallen.
- **Standardkarte:** `/og/seite/<name>.png` (`standard`, `suche`, `themen`, `spiel`, `themen/<slug>`). Titel kommen nur aus Code und CMS, nie aus der URL. Das Spiel heißt wie auf der Seite „Berliner oder nich?“.
- **Beispielsatz:** immer der erste des Wortes. Fällt er weg, wird kein anderer versucht.
- **Kein HTML:** Die Karten sind Takumi-Knoten, Maskieren (SPEC 9) ist deshalb unnötig.
- Eigene Bilder gehen weiter vor: CMS-Vorschaubild, Wortfoto, Titelbild eines Magazinbeitrags oder einer Hauptversion.
