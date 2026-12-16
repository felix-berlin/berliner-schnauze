import type { SearchState } from "@lib/search/state";
import type { ListRow } from "@lib/search/types";

import { setMatomoSearch } from "@utils/analytics";
import { useDebounceFn } from "@vueuse/core";

/**
 * Matomo site search: call after an answer is shown; typing collapses into one hit per pause (1 s, at most every 5 s).
 * Only a changed query counts: a filter or sort change on the same query is no new search.
 */
export function useSearchTracking(category = "Word Search") {
  const track = useDebounceFn(
    (q: string, total: number) => setMatomoSearch(q, category, total),
    1000,
    { maxWait: 5000 },
  );
  let last = "";
  return (q: string, total: number) => {
    if (q === last) return;
    last = q;
    if (q) void track(q, total);
  };
}

/** Filters whose value is the visitor's own text: the event names the filter only, never what was typed. */
const FREE_TEXT = new Set(["starts", "ends", "rhyme"]);
const isEmpty = (v: unknown) =>
  v === undefined || v === "" || v === false || (Array.isArray(v) && v.length === 0);

/** Matomo events of a search state patch (docs/claude/website-tracking.md): `q` is site search, not a filter. */
export const searchPatchEvents = (patch: Partial<SearchState>): [action: string, name: string][] =>
  Object.entries(patch).flatMap(([key, value]): [string, string][] => {
    if (key === "q") return [];
    if (key === "sort") return [["Sort changed", (value as string | undefined) ?? "off"]];
    if (isEmpty(value)) return [["Filter changed", `${key}:off`]];
    if (FREE_TEXT.has(key)) return [["Filter changed", key]];
    const shown = Array.isArray(value) ? value.join(",") : String(value);
    return [["Filter changed", `${key}:${shown}`]];
  });

/** 1-based rank of every hit among the hit rows (letter headings and dividers do not count). */
export const hitPositions = (rows: ListRow[]): Map<string, number> => {
  const ranks = new Map<string, number>();
  for (const row of rows) if (row.kind === "hit") ranks.set(row.hit.entry.slug, ranks.size + 1);
  return ranks;
};
