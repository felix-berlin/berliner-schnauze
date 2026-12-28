# Vorschaubilder „Nahaufnahme“: Entscheidungen

Umsetzung: `website/src/services/ogImage.ts`, Routen in `website/src/pages/og/`.

- **Takumi 2.24.1 statt 2.24.2:** 2.24.2 war bei der Umsetzung jünger als die Mindestalter-Sperre von pnpm (24 h). Renovate zieht nach.
- **Kein Bild-Cache auf der Platte mehr:** Ein Bild kostet rund 10 ms, gespeichert wären es bei allen Wörtern rund 1,5 GB. `OG_CACHE_DIR`, das Volume `ogcache` und der Worker-Thread sind entfallen.
- **Standardkarte:** `/og/seite/<name>.png` (`standard`, `suche`, `themen`, `spiel`, `themen/<slug>`). Titel kommen nur aus Code und CMS, nie aus der URL. Das Spiel heißt wie auf der Seite „Berliner oder nich?“.
- **Beispielsatz:** immer der erste des Wortes. Fällt er weg, wird kein anderer versucht.
- **Wortgröße (Abweichung von SPEC 5):** Das Wort beginnt so groß, dass die erste Bedeutung daneben noch passt. Nach der SPEC stünde „Nich doch“ zweizeilig in 188 px, und Beispiel und weitere Bedeutungen fielen weg, obwohl das Wort eine Stufe kleiner in eine Zeile passt.
- **Anführungszeichen im Beispiel** werden zu ‚…‘, weil der Satz selbst in „…“ steht.
- **Changelog-Karte:** ersetzt die cremefarbene Karte aus `was-ist-neu-v1/SPEC.md` F2. Das kleine Bild der Hauptversion rechts entfällt.
- **Kein eigener Prozess:** Takumi läuft im Webserver. Ein Absturz im nativen Code beendete den ganzen Server (Docker startet ihn neu). In den Tests ließ sich keiner auslösen, ein Worker hätte davor auch nicht geschützt.
- **Referenzen:** Der Ordner `referenz/` aus der SPEC liegt nicht im Repo. Das Bärenbild ist `website/src/assets/images/og-bear.png`.
- **Kein HTML:** Die Karten sind Takumi-Knoten, Maskieren (SPEC 9) ist deshalb unnötig.
- Eigene Bilder gehen weiter vor: CMS-Vorschaubild, Wortfoto, Titelbild eines Magazinbeitrags oder einer Hauptversion.
