import type { TextPart } from "@utils/homeSearch.ts";

import { escapeRegExp } from "@utils/homeSearch.ts";

import { fold, terms } from "./query";

const MIN_TERM = 3;

/** One-entry cache: the list highlights every row with the same query. `matchAll` clones the `g` regex, so sharing it is safe. */
let cached: { q: string; re: RegExp | null } = { q: "", re: null };

function compile(q: string): RegExp | null {
  if (cached.q === q) return cached.re;
  const found = [
    ...new Set(
      terms(q)
        .filter((t) => t.length >= MIN_TERM)
        .map(fold),
    ),
  ].sort((a, b) => b.length - a.length);
  cached = { q, re: found.length ? new RegExp(found.map(escapeRegExp).join("|"), "gu") : null };
  return cached.re;
}

/**
 * Marks every query term of at least 3 letters, case-insensitively and ß = ss. Terms are tried longest first, so
 * at the same start the longest wins; a match that starts inside an earlier one is dropped (the earlier start wins).
 * Matches run on a lowercased, folded copy; `from`/`to` map each of its units back to the start and end of the
 * source character, so a mark covers a whole „ß“ even when the match ends in the middle of its „ss“.
 */
export function highlightParts(text: string, q: string): TextPart[] {
  const re = compile(q);
  if (!re) return [{ mark: false, text }];
  let hay = text.toLowerCase();
  // Fast path: same length, no ß and no Σ (final-sigma context differs from per-character lowercasing) means the
  // folded copy is `hay` itself and every unit maps to itself. Only tr/az/lt have special casing, not "de".
  const fast = hay.length === text.length && !hay.includes("ß") && !text.includes("Σ");
  const from: number[] = [];
  const to: number[] = [];
  if (!fast) {
    hay = "";
    let at = 0;
    for (const ch of text) {
      const folded = fold(ch.toLocaleLowerCase("de"));
      for (let k = 0; k < folded.length; k++) {
        from.push(at);
        to.push(at + ch.length);
      }
      hay += folded;
      at += ch.length;
    }
  }
  const parts: TextPart[] = [];
  let done = 0;
  for (const m of hay.matchAll(re)) {
    const lastUnit = m.index + m[0].length - 1;
    const start = fast ? m.index : from[m.index]!;
    const end = fast ? lastUnit + 1 : to[lastUnit]!;
    if (start < done) continue; // a match inside the previous one's widened ß
    if (start > done) parts.push({ mark: false, text: text.slice(done, start) });
    parts.push({ mark: true, text: text.slice(start, end) });
    done = end;
  }
  if (done < text.length) parts.push({ mark: false, text: text.slice(done) });
  return parts;
}
