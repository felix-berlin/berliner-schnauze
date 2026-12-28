# Performance: Messwerte, Budgets und Entscheidungen

Stand: 27.12.2026. Gemessen lokal in Docker auf 4 Kernen mit dem Produktions-Limit (768 MB, Heap 320) und einer Datenbank in Produktionsgröße: 6000 erfundene Wörter, 538.000 Statistikzeilen, 61.000 Stimmen, 12.000 Jeschichten. Die Zahlen dienen dem Vergleich vorher/nachher. Sie sind keine Werte des VPS.

## Selbst messen

```bash
# DATABASE_URL: lokale Wegwerf-Datenbank, Name endet auf _e2e; mit pg_stat_statements gibt es auch SQL-Zahlen.
# Ohne payload/.env zusätzlich PAYLOAD_SECRET und PAYLOAD_SERVER_URL setzen (beliebige Werte)
NODE_ENV=production pnpm --filter payload-app migrate
NODE_ENV=production pnpm --filter payload-app seed:e2e
NODE_ENV=production pnpm --filter payload-app seed:load    # 6000 Wörter, etwa 75 s
pnpm build:local
cd website && node scripts/load-test.mjs                   # etwa 40 s; Optionen stehen im Kopf des Skripts
node scripts/load-test.mjs --rounds 6 --crawl              # Leak-Test mit allen Wortseiten, etwa 4 min
```

Vorher und nachher je drei Läufe, abwechselnd, ohne andere Last auf dem Rechner. Eine Änderung bleibt nur, wenn sie mindestens 10 % bringt oder der Ausgangswert das Ziel verfehlt.

## Server

Median aus je drei Läufen, Zeiten in ms, gleichzeitige Aufrufe in Klammern.

| Route                          | p50 vorher | p50 nachher | p95 vorher | p95 nachher | Aufrufe/s vorher | nachher |
| ------------------------------ | ---------: | ----------: | ---------: | ----------: | ---------------: | ------: |
| Wortseite, erster Aufruf (4)   |         86 |          71 |        134 |         116 |               44 |      52 |
| Wortseite aus dem Cache (16)   |         12 |          10 |         77 |          18 |              858 |    1419 |
| Startseite aus dem Cache (16)  |         10 |          11 |         33 |          34 |             1248 |    1140 |
| Suche, einzeln (1)             |         28 |          32 |         46 |          45 |               32 |      30 |
| Suche, parallel (8)            |        200 |         195 |        272 |         242 |               35 |      37 |
| Suchindex (4)                  |         30 |           6 |         52 |          18 |              131 |     372 |
| Jeschichten, erster Aufruf (4) |         14 |          11 |         35 |          23 |              241 |     282 |
| OG-Bild, erster Aufruf (2)     |        129 |          96 |        327 |         323 |               12 |      14 |

Die Unterschiede bei gecachten Seiten, Suche und OG-Bildern sind Streuung: Dort hat sich nichts geändert. Ziele waren unter 100 ms p95 für gecachte Seiten und lesende API und unter 500 ms für kalte Wortseiten.

Die Zeile zum OG-Bild stammt noch vom alten Renderer, siehe unten.

### OG-Bilder: Umstieg auf Takumi (28.12.2026)

Alter Stand (`astro-og-canvas` im Worker, Bild-Cache auf der Platte) und neuer Stand (Takumi im Webserver, kein Cache) abwechselnd gemessen, je drei Läufe, 4 Kerne, 768 MB, Heap 320, dieselbe Datenbankgröße. Der Rechner und der Weg über Docker Desktop sind andere als oben, die Werte sind nur untereinander vergleichbar.

| Messung                                         |         alt |           neu |
| ----------------------------------------------- | ----------: | ------------: |
| OG-Bild, erster Aufruf (2), p50 in ms           |          67 |             9 |
| OG-Bild, erster Aufruf (2), p95 in ms           |         198 |            29 |
| OG-Bilder pro Sekunde                           |          22 |           149 |
| RAM von `web` im Lasttest in MiB                | 504 bis 559 |   449 bis 509 |
| 1000 neue OG-Bilder, 8 gleichzeitig: RAM-Spitze | OOM bei 768 | unter 490 MiB |

Alle anderen Routen liegen im Rahmen der Streuung gleichauf. Während der 1000 Bilder antwortet die Startseite aus dem Cache in 14 bis 20 ms (p95), sonst in 2 bis 3 ms. Mit dem alten Renderer brach der Container in jedem Versuch ab (Speicherlimit erreicht, `OOMKilled`).

## Speicher

- **Kein Leck auf dem Server.** Nach dem Abruf aller 6000 Wortseiten und sechs Runden mit CMS-Änderung und Cache-Leerung steht der Heap nach GC in jeder Runde bei 169 MB.
- **`web`:** rund 320 bis 350 MiB nach dem Start, Spitze im Lasttest 509 MiB (seit Takumi, vorher 559). Sie kommt jetzt von den Seiten im Cache, nicht mehr von den OG-Bildern. Das Limit von 768 MB lässt damit 34 % Reserve und bleibt.
- **`cms`:** 205 MiB im Leerlauf, Spitze 588 MiB bei Listen, Bearbeiten und Speichern. Das Limit von 768 MB bleibt. Bild-Uploads sind nicht gemessen.
- **Browser:** Über 65 Seitenwechsel bleiben die Listener bei 252, der JS-Heap wächst um 1,5 MB. Chromium selbst hält je Wechsel ein geparstes Dokument fest (`DocumentStyleEnvironmentVariables` im Heap-Snapshot), etwa 20 KB. Im eigenen Code gibt es dafür keine Ursache.

## Browser

Lighthouse mobil, nach den Server-Änderungen und vor der Änderung an den Filterzählern: Startseite 98, Wortseite 98, `/wort` 79. Bei `/wort` lag das an 920 ms Total Blocking Time, weil nach dem Laden des Index die Filterzähler aller Wörter in einem Stück berechnet wurden. Blockierzeit bei vierfach gedrosselter CPU, Median aus drei Läufen: 719 ms vorher, 513 ms nachher.

## Was geändert wurde

| Änderung                                                                    | Wirkung                                                                                      |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `similarWords`: Vorfilter über gemeinsame Buchstaben                        | 4,6 → 0,8 ms je Wort bei gleichem Ergebnis, etwa 20 % mehr kalte Wortseiten pro Sekunde      |
| Suchindex einmal je Datenstand mit Brotli komprimiert                       | 314 statt 421 KB (vorher zstd durch Traefik); Traefik komprimiert nicht mehr bei jedem Abruf |
| `facets`: eine Prüfung je Wort statt bis zu zehn, Suche mit einfacher Kopie | 22,7 → 3,7 ms je Berechnung                                                                  |
| `fetchStories`: keine Zählabfrage für die eine hervorgehobene Jeschichte    | 5 → 4 SQL-Abfragen, je Wortseite 6 → 5                                                       |

## Gemessen und verworfen

- Suchbegriff in `rankHits` nur einmal vorbereiten, ein gemeinsamer `Intl.NumberFormat`: kein messbarer Unterschied.
- `MALLOC_ARENA_MAX=2`: kein geringerer RAM-Verbrauch.
- Neue Datenbank-Indizes: Die Lesewege liegen unter 1 ms oder laufen im Hintergrund.
- Redis, CDN, zweiter `web`-Container, Server Islands: kein gemessener Bedarf, dafür mehr RAM und mehr Teile.

## Budgets

`website/scripts/docker-smoke.sh` prüft in jedem PR SQL-Abfragen, JS-Größe, Antwortzeit und RAM. Gemessen wird mit den kleinen E2E-Daten. Die Grenzen sind der Messwert plus etwa 20 %, nur bei der Antwortzeit ist es das Ziel von 100 ms. Scheitert eine Messung, ist der Check rot. Der RAM lag in sechs Läufen fünfmal bei 247 bis 259 MB und einmal bei 294 MB; die Grenze richtet sich nach dem höchsten Wert.

| Budget                                    | Gemessen | Grenze |
| ----------------------------------------- | -------: | -----: |
| SQL-Abfragen, 10 Wortseiten               |       43 |     52 |
| SQL-Abfragen, 5 Suchen                    |        0 |      2 |
| SQL-Abfragen, Startseite nach Bearbeitung |       14 |     17 |
| JS der Startseite in KB                   |      145 |    174 |
| JS der Wortseite in KB                    |      141 |    170 |
| Startseite aus dem Cache, p95 in ms       |        3 |    100 |
| RAM von `web` in MB                       |      294 |    350 |

Schlägt ein Budget an: zuerst die Ursache suchen. Ist der Anstieg gewollt, die Grenze im selben PR anheben und den Grund in die Commit-Nachricht schreiben.
