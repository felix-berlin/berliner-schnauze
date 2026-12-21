---
paths:
  - "payload/src/collections/Words.ts"
  - "payload/src/collections/Suggestions.ts"
  - "payload/src/collections/Comments.ts"
  - "payload/src/hooks/adoptSuggestion.ts"
  - "payload/src/hooks/suggestionLock.ts"
  - "payload/src/lib/suggestionEntry.ts"
  - "payload/src/lib/sources.ts"
  - "payload/src/fields/sources.ts"
  - "payload/tests/suggestions*.test.ts"
---

# Word page data, suggestions and mail (payload/)

Moved verbatim from `payload/CLAUDE.md` (Other features); loads when you touch these files. Paths are relative to `payload/`.

- **Word page data**: `words` has `stress`, `grammar`, `examples`, `facts`, `related`; rows may carry a public `contributorName` credit (hidden from MCP, not covered by the 90-day suggestion clean-up: named in the privacy policy). An MCP update replaces these arrays wholesale, `mcpKeepCredits` merges the credits back by row index. **Sources** (`sources`: rows of `text` and/or an http(s) `url`, at most 3, `fields/sources.ts`, rule in `lib/sources.ts` = export `payload-app/sources`): on `suggestions` (types word and fact), `words` and `words.facts[]`; adopting copies them (`compactSources` in `lib/sources.ts`; a new word gets them on `words.sources`). The single `facts[].source` text is gone (migration `drop_facts_source`, issue #2017; the earlier migration had copied it into `sources`). The old v18 `infoText` and the old word-wide `sources` (hasMany text) are gone. Details: `docs/claude/payload-features.md`.
- **Suggestions → words** (`hooks/adoptSuggestion.ts`, `lib/suggestionEntry.ts`, `hooks/suggestionLock.ts`): setting a suggestion to `accepted` takes effect at once in its transaction (new word is created **published**; example/fact/related append a credited row to the live `targetWord` and republish); it refuses with a readable 400 on a trashed, unpublished or draft-changed word. Accepting over MCP is refused (403), bulk accept is refused (400), a suggestion is locked while its linked `word` is published. Details: `docs/claude/payload-features.md`.
- **Suggestions/comments mail**: `afterChange` hooks mail the editors via Payload's nodemailer adapter (`SMTP_URL`, `SUGGEST_MAIL_TO`; without `SMTP_URL` to the console). Site side: `.claude/rules/website-vorschlag.md`.
