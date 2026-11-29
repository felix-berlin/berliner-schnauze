import type { TextPart } from "@utils/homeSearch.ts";

import { terms } from "./query";

const MIN_TERM = 3;

/** ß and ss match each other, like `tierOf` in rank.ts (SPEC §13, Index: normalization treats ß like ss). */
const fold = (text: string) => text.replaceAll("ß", "ss");

/**
 * Marks every query term of at least 3 letters, case-insensitively and ß = ss. Terms are tried longest first, so
 * at the same start the longest wins; a match that starts inside an earlier one is dropped (the earlier start wins).
 * Matches run on a lowercased, folded copy; `from` maps each of its units back to the source character, so a
 * mark covers a whole „ß“ even when the match ends in the middle of its „ss“.
 */
export function highlightParts(text: string, q: string): TextPart[] {
  const found = [
    ...new Set(
      terms(q)
        .filter((t) => t.length >= MIN_TERM)
        .map(fold),
    ),
  ].sort((a, b) => b.length - a.length);
  if (!found.length) return [{ mark: false, text }];
  let hay = "";
  const from: number[] = [];
  let at = 0;
  for (const ch of text) {
    const folded = fold(ch.toLocaleLowerCase("de"));
    for (let k = 0; k < folded.length; k++) from.push(at);
    hay += folded;
    at += ch.length;
  }
  const re = new RegExp(found.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "gu");
  const parts: TextPart[] = [];
  let done = 0;
  for (const m of hay.matchAll(re)) {
    const start = from[m.index]!;
    const last = from[m.index + m[0].length - 1]!;
    const end = last + String.fromCodePoint(text.codePointAt(last)!).length;
    if (start < done) continue; // a match inside the previous one's widened ß
    if (start > done) parts.push({ mark: false, text: text.slice(done, start) });
    parts.push({ mark: true, text: text.slice(start, end) });
    done = end;
  }
  if (done < text.length) parts.push({ mark: false, text: text.slice(done) });
  return parts;
}
