# Repo-Aufräumen vor 2027

Datum: 2026-12-24 · Größe: Projekt · Basis: `claude/zod-shared-validation` (`c92815d5`)

## Absicht

Das Repo soll vor 2027 möglichst sauber und optimiert sein. Das ganze Repo wird einmal nach den Maßstäben von `/simplify` geprüft, und was sich lohnt, wird umgesetzt.

Vorgaben von Felix: `/simplify` als Maßstab, das ganze Repo, möglichst gründlich, sinnvoll aufgeteilt, Basis `claude/zod-shared-validation`, höchstens zwei bis drei PRs, fertig vor 2027. Alles andere in diesem Dokument ist ein Vorschlag und bis zur Freigabe änderbar.

## Ausgangslage (gemessen am 2026-12-24)

- Zeilen: Website-Komponenten 18.100, Website-Logik (`lib`, `utils`, `services`, `stores`, `composable`, `directives`) 13.800, Seiten samt API-Routen 4.900, SCSS 30.600, `payload/src` ohne Migrationen und erzeugte Typen 12.000, Tests 62.800.
- Kopierte Blöcke gibt es kaum: 144 von rund 35.000 Zeilen im Quellcode und 72 von rund 19.600 im SCSS stehen in wiederholten Zehn-Zeilen-Blöcken (grober Textscan).
- Ungenutzt ist nur ein Export: `MULTIPLIER_LABELS` (`payload/src/lib/bonRules.ts`). 86 weitere Exporte werden nur in der eigenen Datei gebraucht.
- Zwölf Vue- und Astro-Dateien haben mehr als 300 Zeilen, der größte Test (`payload/tests/mcp.test.ts`) hat 1.913.
- Store-Tests liegen in zwei Ordnern (`tests/unit/store` und `tests/unit/stores`), beide mit einer `installApp.test.ts`.
- Kein anderer Worktree hat Commits, die in `main` fehlen.

Daraus folgt: Der Gewinn liegt bei Struktur, Styles und Tests, kaum bei totem Code.

## Ziele

1. Jeder Bereich im Umfang ist geprüft. Das Ergebnis steht in einer Liste mit Entscheidung pro Fund.
2. Alle freigegebenen Funde sind umgesetzt und bis 31.12. gemergt.
3. Weniger Code für dasselbe Verhalten. Die Zeilen je Bereich werden vorher und nachher gemessen und im PR genannt. Eine Zielzahl gibt es nicht, sie würde zu falschen Kürzungen verleiten.

## Nicht-Ziele

- Neue Funktionen, neue Abhängigkeiten, Versions-Updates, Änderungen an Design oder Texten.
- Eine neue Messrunde zur Ladezeit; die lief mit #2088. Unnötige Arbeit im Code (doppelte Abfragen, wiederholte Berechnungen) zählt dagegen zum Umfang.
- Fehlersuche. Fällt ein Fehler auf, kommt er auf eine eigene Liste und wird nicht nebenbei behoben.

## Was das Vorhaben scheitern ließe

- Die Seite verhält sich anders oder sieht anders aus als vorher.
- Schutz geht verloren: Validierung, Fehlerbehandlung, Zugriffsregeln, Barrierefreiheit oder ein Test, der als einziger ein Verhalten absichert.
- Neue Abstraktionen, die nur eine Stelle bedienen, oder zerlegte Dateien, die man nur zusammen versteht.
- Am 31.12. liegt ein halb umgebauter Bereich offen herum.

## Umfang

**Drin:** `shared/`, `payload/src`, `website/src`, `website/server`, alle Tests, `scripts/`, `website/scripts`, `.github/`, Konfiguration im Root und in den Paketen. `CLAUDE.md`-Dateien, `.claude/rules/` und `docs/claude/` werden nur angepasst, wo der Umbau sie veralten lässt.

**Draußen:** bestehende Migrationen, erzeugte Dateien (`payload-types.ts`, `_tokens.generated.scss`, Lockfile), `data/`, `docs/design/`, alte Specs und Pläne, das Komodo-Repo. Beim Berliner Bären (5.700 Zeilen SCSS) werden nur nachweislich ungenutzte Teile entfernt, die Zeichnung selbst bleibt.

**Verhalten bleibt gleich** heißt: gleiche Darstellung, gleiche Semantik und Bedienung (auch für Screenreader), gleiche Metadaten und strukturierte Daten, gleiche API-Antworten, URLs, Cookies, Speicherschlüssel, Matomo-Ereignisse, MCP-Tools und gleiches Datenbankschema. Klassennamen und neutrale Wrapper-Elemente dürfen sich ändern, sonst ließen sich Styles und Komponenten kaum zusammenlegen. `js-`-Klassen und `data-`-Attribute, an denen Skripte oder Tracking hängen, bleiben.

**Ausnahme zur Entscheidung:** `payload/CLAUDE.md` nennt drei fällige Schema-Aufräumarbeiten. Sie löschen Daten in Produktion, kommen als eigene Einträge auf die Liste und werden nur umgesetzt, wenn Felix sie dort ausdrücklich freigibt.

- `donationHighlights` in `company` löscht nur Zeilen in einer gemeinsamen Tabelle und geht in einem Schritt.
- `facts` in `home` und `steps` in `anki` löschen ganze Tabellen und brauchen zwei Releases. Die Website liest beide Globals ohne `select` (`website/src/services/payload/site.ts:16`), und Payload fragt dann alle Array-Tabellen mit ab. Beim rollenden Deploy träfe das noch laufende alte `web` auf fehlende Tabellen. Zuerst muss ein Release die Felder nicht mehr abfragen, erst das nächste löscht sie. Das ist am Code gelesen, nicht nachgestellt.

## Ansätze

| Weg                                      | Für                                                           | Gegen                                                      |
| ---------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------- |
| A: Bereich prüfen, umbauen, PR, nächster | Früh fertige Ergebnisse                                       | Bereichsübergreifendes fällt spät auf; viele PRs           |
| **B: erst alles prüfen, dann umbauen**   | Gesamtbild vor dem ersten Umbau; Unwichtiges fällt zuerst weg | Erster Umbau später; paralleles Prüfen kostet viele Tokens |
| C: alles in einem PR                     | Ein CI-Lauf, ein Merge                                        | Kaum prüfbar; Ursache eines Bruchs schwer zu finden        |

Empfohlen war B mit etwa sechs PRs. Felix hat auf zwei bis drei PRs begrenzt; das lese ich als B in drei PRs.

## Ablauf

### 1. Prüfen (nur lesend)

Elf Prüfer laufen parallel, jeder mit festem Dateibereich:

| Nr.  | Bereich                                                                                                                                          |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | `payload/src` und `shared/`                                                                                                                      |
| 2    | Website-Logik: `lib`, `utils`, `services`, `stores`, `composable`, `directives`, `middleware`, `plugins`, `data`, `types`, `pages/api`, `server` |
| 3    | Komponenten `word`, `word-feedback`, `search`, `home`, `themen`                                                                                  |
| 4    | übrige Komponenten, Seiten, Layouts                                                                                                              |
| 5, 6 | SCSS, nach Dateinamen in zwei Hälften; Nr. 6 übernimmt auch alle Ordner neben `components` und `website/tokens/`                                 |
| 7, 8 | Unit-Tests der Website: Komponenten; alles andere samt Helfern und Setup                                                                         |
| 9    | `payload/tests` und E2E                                                                                                                          |
| 10   | `scripts/`, `website/scripts`, `.github/`, `patches/`, Konfiguration                                                                             |
| 11   | Querschnitt: dieselbe Regel oder derselbe Helfer in mehreren Paketen oder Ordnern                                                                |

Jeder prüft auf vier Punkte: Wiederverwendung, Vereinfachung, Effizienz, richtige Ebene. Vor der Arbeit liest er die `CLAUDE.md` und die Regeldateien seines Bereichs. Bewusst Gesetztes, das dort oder in einem `shortcut:`-Kommentar begründet ist, ist kein Fund.

Ein Fund nennt: Ort (`datei:zeile`), was heute dort steht, den Vorschlag, alle betroffenen Aufrufer, die geschätzte Zeilendifferenz, Nutzen, Risiko und die Prüfung, die gleiches Verhalten belegt.

Ein Fund lohnt sich, wenn er eine doppelte Regel auf eine Stelle bringt, spürbar Code entfernt, unnötige Arbeit zur Laufzeit oder in CI spart oder eine Datei in für sich verständliche Teile trennt. Geschmacksfragen und reine Umbenennungen zählen nicht. Dateigröße allein ist kein Grund.

### 2. Sortieren

Jeder Fund wird am Code nachgeprüft, Falsches fliegt raus, Doppeltes wird zusammengelegt. Das Ergebnis ist `docs/audit-2026-12-24.md`, im Aufbau wie `docs/audit-2026-11-13.md`: Funde nach Nutzen und Risiko sortiert und je einem PR zugeordnet, dazu die Fehlerliste und die drei Schema-Einträge.

**Kein Haltepunkt:** Felix hat am 24.12. die eigenständige Umsetzung freigegeben. Claude entscheidet nach den Kriterien oben, welche Funde umgesetzt werden, und hält die Entscheidung in der Liste fest. Schema-Einträge und Fehler werden nur gemeldet, bis Felix sie einzeln freigibt.

### 3. Umbauen in drei PRs

| PR  | Inhalt                                                                                                |
| --- | ----------------------------------------------------------------------------------------------------- |
| 1   | Fundament: `shared/`, `payload/`, Website-Logik, Querschnittsfunde, jeweils mit den zugehörigen Tests |
| 2   | Oberfläche: Komponenten, Seiten, Layouts, SCSS, jeweils mit den zugehörigen Tests                     |
| 3   | Testaufbau, E2E, `scripts/`, CI, Konfiguration                                                        |

- Die Basis hat eigene PRs: #2089 (nach `main`) und darauf #2096 (`claude/zod-shared-validation`). Sie zählen nicht zu den drei PRs und werden zuerst gemergt.
- PR 1 entsteht auf `felix-berlin/simply` und baut auf #2096 auf. Vor dem Prüfen, vor dem ersten Umbau und vor jedem PR wird die Basis neu geholt; neue Commits werden hineingemergt, und Funde in den betroffenen Dateien werden nachgeprüft.
- PR 2 und 3 bauen auf dem jeweils vorigen Branch auf. Bei gestapelten PRs laufen `CI` (Lint, Typen) und CodeQL nicht, weil beide nur bei Basis `main` starten; `main` verlangt aber beide. Lint und Typen laufen deshalb vorher lokal, und nach dem Umhängen auf `main` folgt ein Push, weil das Umhängen allein keinen Workflow startet.
- Ein Commit pro Fund oder pro zusammengehöriger Gruppe, damit sich jeder einzeln zurücknehmen lässt.
- Vor jedem PR läuft `/simplify` über dessen Diff, danach ein Code-Review auf Fehler.
- Felix merged. Claude merged nicht.

### 4. Ausrollen

Merges nach `main` lösen nur bei `fix`, `perf` oder `feat` ein Release aus. #2089 und #2096 enthalten beide `fix`-Commits und gehen mit ihrem Merge live. Effizienzfunde werden als `perf` eingetragen. Hat einer der drei PRs keinen solchen Commit, steht das im PR, und der Umbau geht mit dem nächsten Release live.

## Prüfung

Vor dem ersten Umbau wird einmal alles auf der Basis ausgeführt, damit schon vorhandene Fehler bekannt sind; dazu zählt der Check `test (6)` in #2089, der einmal rot war und am 24.12. neu lief.

Vor jedem PR: `lint:js:check`, `lint:style:check` und `tokens:check` in `website/`, `lint:check` in `payload/` und `shared/`, `pnpm format:check`, `pnpm typechecking`, `pnpm test:unit`, `pnpm cms:test` gegen die `_test`-Datenbank, `pnpm build:local` und die betroffenen E2E-Specs. Die ganze E2E-Suite läuft in CI.

- **Tests und Umbau getrennt:** Ein Test wird nicht im selben Commit inhaltlich geändert wie der Code, den er absichert. Zieht nur ein Importpfad oder ein Name um, ist das erlaubt.
- **Tests kürzen:** Zusammenlegen ja; streichen nur, wenn ein anderer Test denselben Fall prüft. Die Abdeckung der geänderten Dateien sinkt nicht.
- **Styles und Markup:** Vorher-nachher-Vergleich mit dem vorhandenen `visual-baseline.spec.ts` (16 Seiten, hell und dunkel, mehrere Breiten, nur lokal). Teile von Startseite und Wortseite sind dort maskiert und werden einzeln verglichen. Erwartet wird kein Unterschied.
- **Schema:** Außer bei freigegebenen Schema-Einträgen erzeugt `payload-types.ts` keinen Diff, und es entsteht keine Migration.

## Wenn die Zeit knapp wird

Nur Felix merged, und die PRs bauen aufeinander auf. Deshalb steht PR 1 spätestens am 28.12. zum Merge bereit, PR 2 und 3 spätestens am 30.12. Was dann nicht geprüft in einem PR steht, kommt nicht mehr hinein und bleibt als offen in der Liste. Zuerst entfällt PR 3, dann die Funde mit dem kleinsten Nutzen aus PR 2.

## Dem Umsetzer überlassen

Reihenfolge der Funde innerhalb eines PRs, Zuschnitt der Commits, Namen und Orte neuer gemeinsamer Helfer nach den Konventionen im Repo, und welche Seiten zusätzlich zum Vergleichslauf angesehen werden.
