---
paths:
  - "payload/src/globals/**"
  - "payload/src/lib/storyPrompt.ts"
---

# Editable site texts (payload/)

Moved verbatim from `payload/CLAUDE.md` (Other features); loads when you touch these files. Paths are relative to `payload/`. "Pending contract" below refers to the section Schema and migrations in `payload/CLAUDE.md`.

- **Editable site texts**: globals `home` (start page: intro, try-words, browse links, knowledge text, six sound rules, FAQ, about sentence; `facts` is a leftover of the old page, see **Pending contract** above; topic sayings and the magazine teaser quote/IPA live on `themen` and `posts`), `anki` (/anki: all page texts, audiences, features, FAQ, image; placeholders `{liteWords}`/`{totalWords}`/`{missingWords}`/`{price}`, `[…]` becomes a link with a target fixed in the page; text defaults in `lib/ankiPage.ts`, an empty field shows the default; `steps` is unused, see **Pending contract**), `company` (platforms with `subtitle` and `primary`, wallets, social links; `donationHighlights` is unused, see **Pending contract**), `support-page` (/support: headings, body texts, FAQ, amounts, images, costs; button microtexts and default platform subtitles stay in code; text defaults in `lib/supportPage.ts`, an empty text shows the default), `word-page` (word page: `storyPrompt`, the „Frage der Woche“ with `{Wort}`; empty = `STORY_PROMPT_DEFAULT`, filled by `storyPrompt()` in `lib/storyPrompt.ts`). Price (Polar) and layouts stay in code. All editable globals (also `navigation`, `affiliate`) have drafts: the site reads the main row (`findGlobal` without `draft`), a draft save only writes a version; publish in the admin or with `publishGlobal`.
