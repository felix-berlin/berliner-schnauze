/** Event WordActions dispatches on `document` once it is mounted: the sidebar buttons work only after that. */
// Own module, not wordToc.ts: that one reaches payload-app/word-derived (hyphenation dictionary, ~40 KiB) via wordAnalysis.
export const WORD_ACTIONS_READY = "word-actions:ready";
