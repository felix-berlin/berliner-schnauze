# Decisions: Berliner oder nich? v2

Decided by Felix on 2026-12-22. Where this file and `SPEC.md` differ, this file wins.

## Open points from SPEC M

| Point | Decision |
| --- | --- |
| M1 record | Only runs played to the end count as a record. A self-ended run sets no record and sends no `New Highscore`. |
| M2 hold times | 1,400 ms (right) and 3,200 ms (wrong), two constants in one place. |
| M3 redeeming while someone plays here | Show the warning sentence proposed in M3. |
| M4 trial card | The word comes from the dictionary: the same card `BonTeaser` gets on the home page (`stats.bon.card`). Replaces the fixed „Muckefuck“ in D1; it may be an invented word. |
| M5 `/share` | `noindex, follow`. |

## Further decisions

- Matomo: exclude the query parameter `r` (`setExcludedQueryParams`), because the share URL carries the player name. Part of PR 1.
- New token `color.text.danger` (`#c62828` / `#ff8a80`).
- Implementation follows modern-web-guidance (fetch the matching guides before each PR).
- Reuse existing components where it makes sense.

## Added after the SPEC (2026-12-22)

- The trial card on the start plays the existing how-to-play hint of a run's first card (wiggle and swiping hand, 3 s, gone on first touch, none with reduced motion).
- The mock screenshots (`assets/`, named in SPEC and PROMPT) are not kept in the repo.
- `POST /api/bon/finish` is idempotent (asked for after the review, although the rebuild left endpoints alone): a lost reply no longer costs the result.
- A failed „who plays here“ lookup warns: „Falls hier schon jemand spielt, hol dir vorher den Code dafür.“
- BON requests give up after 15 s and can be retried.

## Pull requests

1. Fixes: name „nich?“ (C), Matomo on `/share` (L4, M5), self-ended runs (G2, M1).
2. Game and result: E, F, G, J.
3. Start, leaderboard, shared result: D, H, I, old styles, docs.

## Findings at the start (base `f6189c5`)

- BON files from SPEC O are unchanged.
- `anki-v1` is implemented (`color.warm.flashcard`, `flashcard-edge` exist). No trace of `einstellungen-v1`.
- `finish` rejects self-ended runs (`payload/src/lib/bonRules.ts:60`), yet the client stores them as a record (`website/src/composable/useBon.ts:195-206`).
- `/share` puts the player name into `data-content-piece` (`website/src/components/games/BonShareView.vue:82-86`).
