import type { SearchState } from "./state";

import { hasContent, hasLetter, matches } from "./filters";
import { CONTENT_KEYS, type ContentKey, type SearchEntry } from "./types";

/**
 * Each option's count ignores its own group, so it shows what selecting it would give. The groups are joined by AND:
 * one check of all other groups per word is enough, the letter and the content are then looked at on their own.
 */
export function facets(entries: SearchEntry[], s: SearchState) {
  const letters: Record<string, number> = {};
  const content = Object.fromEntries(CONTENT_KEYS.map((k) => [k, 0])) as Record<ContentKey, number>;
  let total = 0;
  const others = { ...s, content: [], letter: undefined };
  for (const e of entries) {
    if (!matches(e, others)) continue;
    const letter = hasLetter(e, s.letter);
    const inContent = !s.content.length || s.content.some((k) => hasContent(e, k));
    if (letter && inContent) total++;
    if (inContent) letters[e.wordGroup] = (letters[e.wordGroup] ?? 0) + 1;
    if (letter) for (const k of CONTENT_KEYS) if (hasContent(e, k)) content[k]++;
  }
  return { content, letters, total };
}
