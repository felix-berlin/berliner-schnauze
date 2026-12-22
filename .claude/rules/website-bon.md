---
paths:
  - "website/src/components/games/**"
  - "website/src/services/bon*.ts"
  - "website/src/pages/api/bon/**"
  - "website/src/pages/games/**"
---

# BON game (website/)

Moved verbatim from `website/CLAUDE.md` (Architecture); loads when you touch these files. Paths are relative to `website/`.

- **BON game** (`src/components/games/`, `services/bonGame.ts`, `pages/api/bon/`; spec `docs/design/bon-v2/SPEC.md` + `DECISIONS.md` for the screens (copy is binding), `docs/design/bon/SPEC.md` for rules and endpoints): server-driven and plays without cookies; the client never holds a solution, every card is checked by `POST /api/bon/answer`; only `finish` needs the visitor cookie and ranks the game. Rate limits are in memory (off on the e2e server). **Read `docs/claude/website-bon.md` before changing endpoints, ranking, names, share links or motion.**
- **BON player code** (`pages/api/bon/{player,redeem}.ts`, `services/bonPlayer.ts`): one code per player in cookie `bon_player`, DB holds only its sha256; renaming rewrites the identity's games. Details in `docs/claude/website-bon.md`.
