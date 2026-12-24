# Entscheidungen: Einstellungen v1

Die in SPEC und PROMPT genannten Ordner `assets/` und `design/` liegen nicht im Repo.

Felix, 22. Dezember 2026. Ergänzt `SPEC.md`; bei Widerspruch gilt diese Datei.

## Offene Punkte aus SPEC Abschnitt K

1. **Wortliste:** `api-search-index` gilt offline 7 Tage (vorher 3 Stunden).
2. **Benachrichtigungen verschicken:** eigener Auftrag, zuerst „Wort des Tages“. Der Abschnitt ist gebaut, die Liste der freigeschalteten Arten bleibt leer, er wird also nicht gerendert.
3. **Bildgröße:** kein CORS-Umbau. Nur die Anzahl, kein Balken, Summe mit „ohne Bilder“.
4. **Besuche zählen:** Aus: „Aus. Dein Besuch wird nicht gezählt. Das merkt sich dein Browser mit einem Cookie.“ „Ohne Cookies, auf meinem eigenen Server.“ steht nur im An-Zustand. Der Link zum Datenschutz steht immer da.
5. **Spielstand:** „Bestwert, Statistik und Name aus „Berliner oder nich?“. Die Rangliste bleibt, und dein Name dort auch.“
6. **Wartende Vorschläge:** eigene Zeile, sobald welche in der Warteschlange (IndexedDB) liegen: „2 Vorschläge warten auf Verbindung, mit Name und E-Mail.“, Einzahl „1 Vorschlag wartet auf Verbindung, mit Name und E-Mail.“ Der Zusatz steht nur da, wenn Name oder E-Mail dabei sind. „Löschen“ mit „Rückgängig“, „Alles davon löschen“ nimmt sie mit.

## Zusätzlich geklärt

- **„Alles neu laden“ bei Netzabbruch:** Bricht die Verbindung mittendrin ab, bleiben auch die übrigen Speicher stehen, die Seite lädt nicht neu, es kommt der Fehler-Toast. Antwortet der Server nur bei einer einzelnen Datei mit einem Fehler (404), bleibt deren alte Fassung und der Ablauf geht weiter.
- **Wort des Tages, „Stand von heute“:** gilt nur, wenn der Eintrag noch gültig **und** von heute (Berliner Zeit) ist. Sonst „Noch nicht geladen.“, oder, wenn ein veralteter Eintrag gespeichert ist (die Zeile unten zeigt ihn dann), „Der gespeicherte Stand ist nicht mehr aktuell.“
- **Seiten und Wortliste, veraltet:** sind Einträge gespeichert, aber alle abgelaufen, steht „Die gespeicherten Seiten sind zu alt.“ bzw. „Die gespeicherte Wortliste ist nicht mehr aktuell.“ statt „noch nicht gespeichert/geladen“. Alle drei Veraltet-Texte gibt es nur mit aktivem Service Worker.

## Dateien außerhalb von SPEC Abschnitt M

- `website/src/components/ConfirmDialog.vue` samt Styles und Test: entfernt, nur die alte Cache-Seite benutzte ihn.
- `website/astro.config.mjs`: Route der Wortliste gilt für die eigene Herkunft statt fest für `https://berliner-schnauze.wtf`, sonst speichern lokale Builds und E2E sie nie. Die Fristen stehen in `website/src/lib/cacheLimits.ts`.
- `website/src/composable/useSearchHistory.ts`: eine gemeinsame Liste je Seite. Sonst schreibt die Schnellsuche im Kopf gelöschte Begriffe zurück.
- `website/src/components/ColorModePicker.vue`: Option `showLabels` entfernt, nur die alte Einstellungsseite benutzte sie. Das Menü sieht aus wie vorher.
- `website/src/stores/bonStats.ts`, `wordFeedback.ts`: neu lesen, wenn ein anderer Tab etwas geändert hat; Startwerte des Spielstands exportiert.
- `website/src/components/VorschlagField.vue` und Styles: optionale Angaben `optional` und `alert`, Farbe des Fehlertexts von außen setzbar. Das Vorschlagsformular bleibt unverändert.
- `website/src/styles/base/_inputs.scss`, `_accordion.scss`, `docs/accordion.md`: Farbe des eingeschalteten Schalters und Seite des Pfeils von außen setzbar, Vorgaben unverändert.
- Verweise auf ersetzte Komponenten in `website/CLAUDE.md`, `.claude/rules/website-pwa-build.md` und `docs/`.
- `website/src/services/searchIndex.ts`: nur ein Kommentar zur neuen Frist der Wortliste.
- `website/src/lib/vorschlag/queue.ts`, `offline.ts`, `website/src/components/VorschlagSync.vue`: Warteschlange in einem Schritt leeren und wieder füllen; ein gelöschter Vorschlag geht auch dann nicht mehr raus, wenn das Verschicken schon läuft.

## Bei der Umsetzung festgelegt

- **Befund 6** (`$isPwaInstalled`): beide Seiten abonnieren `$installPrompt`, wie `InstallApp.vue`. Der Store bleibt unverändert.
- **Fehlertext am Feld:** `--color-text-accent` statt des Rots aus dem Vorschlagsformular (`--color-status-danger`). Das Rot erreicht auf dem Seitengrund nur 3,2:1, nötig sind 4,5:1.
- **Antworten 429 und 5xx** beim Neuladen zählen wie ein Netzabbruch: nichts wird ersetzt.
- **Inhaltsbreite:** 1040px wie im Entwurf, mit Seitenrand 1120px. Mobil gilt der vorhandene Seitenrand von 20px statt 16px.
