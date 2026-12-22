# Anki Danke v1: Entscheidungen

Stand 22. Dezember 2026, zu SPEC Abschnitt K.

| Punkt | Entscheidung |
|---|---|
| K1 Kundenportal | Die Adresse wird später eingetragen. Öffentliche Umgebungsvariable neben `ANKI_DECK_FULL_CHECKOUT`; ist sie leer, entfallen Link und Satzteil (SPEC H). Kein `TODO(danke):`, offen bleibt nur der Wert in Infisical (prod und staging). Er wird beim Build eingesetzt, gilt also erst mit dem nächsten Release-Image; im Komodo-Stack wirkt er nicht. |
| K2 Testkauf | Geprüft, passt. Texte wie in der SPEC. |
| K3 Impressum | Die E-Mail-Adresse bleibt dort. Hinweis wie in der SPEC. |

## Umsetzung

- Aus `anki-v1` (Commit `1110343a`) wiederverwenden: Tokens `color.warm.flashcard` und `flashcard-edge`, `o-dot-ground`, Brotkrumen wie auf `/anki`, Muster der Schrittnummern und des Hinweises mit Stapel-Icon.
- Gemeinsame Teile nicht doppelt bauen (SPEC M). Dafür dürfen auch geändert werden: `website/src/pages/anki.astro`, `styles/components/_anki-plan.scss`, `_anki-steps.scss` und neue gemeinsame Komponenten samt Styles.
- Die Kaufzählung wird per E2E über `window._paq` getestet (Analytics aus, nichts geht an Matomo). Das Skript in `danke.astro` bleibt unverändert.
