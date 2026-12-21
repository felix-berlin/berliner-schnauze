---
paths:
  - "payload/src/jobs/**"
  - "payload/src/components/Stats*"
  - "payload/src/components/stats/**"
  - "payload/src/lib/stats*.ts"
  - "payload/src/lib/wordStats.ts"
  - "payload/src/lib/mcpStats.ts"
  - "payload/src/collections/WordStats.ts"
---

# Jobs, retention, admin stats, trending words (payload/)

Moved verbatim from `payload/CLAUDE.md` (Other features); loads when you touch these files. Paths are relative to `payload/`.

- **Jobs** (scheduled publishing of posts and changelogs, and the retention task) run only where `PAYLOAD_RUN_JOBS=true` (the `cms` container), never in the site's Local API process.
- **Retention job** (`src/jobs/retention.ts`, daily 03:30 UTC, only where `PAYLOAD_RUN_JOBS=true`): clears personal data after fixed periods (suggestion name/mail 90 days, never-handled 365, comments 183, feedback `visitor` hash 13 months, report mail 90). The periods are promised in the privacy policy; change both together. Details: `docs/claude/payload-features.md`.
- **Admin stats** (`/admin/stats`, `components/StatsView.tsx`, `lib/statsQueries.ts`): range and choices live in the URL (parsed by `lib/statsParams.ts`/`statsRange.ts`); queries are raw SQL that bypasses access and hooks, so table/column names must follow any rename (`statsQueries.test.ts` checks). Details: `docs/claude/payload-features.md`.

## Trending words (`word-stats`, export `payload-app/word-stats`)

Collection `word-stats` (one row per word and Berlin day, counters, no timestamps for privacy); `trending()` ranks published words only; its `collect()` is raw SQL that bypasses access and hooks, so table/column names must follow any rename. Site routes: `POST /api/word-pulse`, `GET /api/trending`. Formulas and limits: `docs/claude/payload-features.md`.
