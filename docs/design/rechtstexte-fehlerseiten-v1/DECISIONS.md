# Entscheidungen (22.12.2026, nach der Bestandsaufnahme)

Diese Datei geht SPEC.md und PROMPT.md vor.

## Offene Punkte (SPEC M)

1. Spielname: „Berliner oder nich?“.
2. Hofbriefkasten: wird verwendet, aus den Payload-Medien (in Produktion ID 42). Neues Upload-Feld bei `pages` samt
   Migration (additiv); Felix wählt das Bild nach dem Deploy im CMS. Ohne Bild bleibt die rechte Spalte weg.
3. KI-Bild: keine Kennzeichnung, kein TODO.

## Zusätzlicher Umfang (über SPEC O und PROMPT Punkt 6 hinaus)

- Neues semantisches Token für Pfosten und Schildrahmen, `--sign-post`: hell `#2b333b`, dunkel `#5b6874`
  (Token-JSON und generierte Datei).
- `payload/src/seed/e2e.ts`: erfundene Rechtstexte mit mehreren Abschnitten, Matomo-Abschnitt und Stand-Zeile.
- `payload/`: das Bildfeld, Migration, Payload-Typen und deren Tests.

## Befunde der Bestandsaufnahme

- Die Vorschlagssuche der Wort-404 braucht bei 5.929 Wörtern rund 2 ms: kein eigenes Ratenlimit.
- Ein warm gelaufener Server liefert bei gestoppter Datenbank weiter gecachte Seiten mit 200. Das bleibt so; der
  503-Nachweis läuft gegen einen frisch gestarteten Server.
