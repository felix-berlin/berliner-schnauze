# Wortseite v23: Entscheidungen zur Umsetzung

Die fachliche Spec ist `wortseite-v23-handoff.zip` (`SPEC.md`, `PROMPT.md`, `design/`, `assets/`). Sie bleibt die Quelle für Layout, Texte und Tokens. Dieses Dokument hält nur fest, was beim Umsetzen entschieden wurde und was vom Repo-Stand abweicht.

## Ziel

Wortseite v23 auf Basis von v22: Jeschichten (Melden, Link, Antworten, Bearbeiten und Löschen, Offline; Issue #1948), Linienplan für Verwandte Wörter, Alternativwörter, Übersetzungen, lange Lemmata, Wortzerlegung. Nicht-Ziele: alles, was die Spec nicht nennt, bleibt wie in v22. Texte wörtlich aus der Spec, kein Pillen-Radius, Orange nur für die Marke.

## Reihenfolge

1. F Jeschichten
2. E Linienplan
3. G1 `kind` an `alternativeWords` (Schema, Migration, Skript), dann A Alternativwörter
4. B Übersetzungen
5. C Lange Lemmata
6. D Wortzerlegung

Vor jedem Einbau zeigt die Bestandsaufnahme, was heute wo gerendert wird.

## Stand im Repo (verifiziert)

- `related[]` mit `gleich`, `gegenteil`, `verwandt`, `redewendung` gibt es; `relatedWords` ist entfernt. `WordNetworkCard.astro` zeichnet das v22-Netz und wird durch den Linienplan ersetzt.
- `alternativeWords` hat nur `alternativeWord` (Text). Die Wortseite zeigt sie nicht. Die Suche findet sie (`939e8421`).
- `/api/stories` und `/api/comment-reports` gibt es. `WordStories.vue` hat kein Mehr-Menü und keine `story-<id>`-Anker.
- Bearbeiten und Löschen (5 Minuten) und Antworten wurden mit `89c3cdd1` entfernt. Quelle zum Zurückholen: `89c3cdd1^` (`api/comments/index.ts`, `api/comments/[id].ts`, `services/payload/comments.ts`, `utils/commentSchema.ts` und die Tests `comment-own`, `comment-thread`, `comments`).
- `derived.decomposition` ist in `wordPage.ts` nicht vorhanden. Vor D prüfen, woher die Zerlegung kommt (`decomposeCompoundWord` in `payload/src/lib`).

## Entscheidungen

**G2 Antworten bleiben.** Die Migration `20261123_191000_remove_comment_replies` wird ein No-op (`up` leer, `down` leer, Kommentar nennt den Grund). `payload/src/scripts/removeCommentReplies.ts` entfällt. Die Endpunkte werden aus `89c3cdd1^` zurückgeholt und an `/api/stories` und die Spec angepasst (`PATCH/DELETE /api/comments/:id` bleibt, wie in der Spec).

**G5 Betreiber-Kennzeichen.** Neues Feld `byOperator` (Checkbox) in `comments`. Schreibzugriff nur für eingeloggte CMS-Nutzer, nie über die öffentliche API oder MCP. Ein Betreiber legt die Antwort im Admin an (`parent` gesetzt, Haken gesetzt). Die Seite zeigt dann „Berliner Schnauze“ mit dem Kennzeichen „Wörterbuch“. Expand-Migration, eine nullable Spalte. Das Feld erscheint nur in der öffentlichen Ausgabe, nicht in Vorschläge oder Exporte.

**G1 `kind` an `alternativeWords`.** Select `spelling | short | family`, nullable in der Datenbank, im Admin Pflicht für neue Einträge. Bestand bleibt `null` und erscheint in der Zeile „Auch:“. Die Suche zeigt „Gefunden über die Schreibweise/Kurzform/Wortfamilie“ nur bei gesetztem `kind`, sonst „Gefunden über“. Ein einmaliges Skript schlägt eine Zuordnung vor (Präfix des Lemmas: Kurzform; gleicher Stamm: Wortfamilie; kleine Editierdistanz: Schreibvariante) und schreibt nichts. Importiert wird erst nach deiner Prüfung.

**Übrige offene Punkte.** G3 (Datenschutzerklärung): `docs/datenschutz-update-v18.md` Punkt 5 um Melden und Antworten ergänzen, als eigener Schritt in F. G4, G7 bis G9: `TODO(v23):` im Code, nicht entschieden. G6: 500 Zeichen laut Spec-Vorschlag, mit `TODO(v23):`.

## Ansatz

Pro Teil ein eigener Commit-Strang, nur Expand-Migrationen (neue nullable Spalte, kein Drop), Tests nach `PROMPT.md`. Keine echten Namen oder Texte aus der Produktionsdatenbank in Fixtures. Vor jedem Deploy weise ich auf G2 hin: Die Migration ist ein No-op, es werden also keine Antworten gelöscht.

## Prüfung durch den Bauenden

Ich habe das Dokument als Bauender gelesen. Offene Fragen, die nur du beantworten kannst, sind keine geblieben. Von mir gesetzt: Das Feld `byOperator` bekommt keinen Eintrag in Suche oder Anki-Export, die Länge einer Antwort bleibt 500, `kind` ist im Admin nur bei neuen Einträgen Pflicht.
