import { distance } from "@lib/search/distance";
import { setMatomoSearch } from "@utils/analytics";

type Typed = { at: number; q: string; seen: boolean; sent: boolean; total: number };

/** Without a further key press the query counts after this time (ms); leaving the page counts it at once. */
export const SEARCH_IDLE = 10_000;
/** A cleared or replaced query counts only if its answer stood at least this long (ms). */
export const SEARCH_SEEN = 1000;
/** Single letters are never a search, only its beginning. */
const MIN_LETTERS = 2;

/** Growing, shortening and correcting a query belong to one search; a different one starts the next. */
const sameSearch = (before: string, after: string): boolean => {
  const [a, b] = [before.toLowerCase(), after.toLowerCase()];
  if (a.slice(0, MIN_LETTERS) !== b.slice(0, MIN_LETTERS)) return false;
  return a.startsWith(b) || b.startsWith(a) || distance(a, b) < Math.max(a.length, b.length) / 2;
};

/**
 * Matomo site search without half-typed queries: everything typed in one go counts once, as it stood in the end or before it was deleted.
 * `track` takes every shown answer, `flush` sends what is still open.
 */
export function createSearchTracker(category: string) {
  let current: Typed | undefined;
  /** What stood before the visitor began to delete: it counts if they empty the field or start another search. */
  let full: Typed | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const send = (typed: Typed | undefined) => {
    if (!typed || typed.sent) return;
    typed.sent = true;
    setMatomoSearch(typed.q, category, typed.total);
  };
  const flush = () => {
    clearTimeout(timer);
    send(current);
  };

  const track = (q: string, total: number) => {
    if (q === (current?.q ?? "")) return; // a filter or sort change is no new search
    clearTimeout(timer);
    const next =
      q.length < MIN_LETTERS ? undefined : { at: Date.now(), q, seen: false, sent: false, total };
    if (current) {
      current.seen ||= Date.now() - current.at >= SEARCH_SEEN;
      if (!full || !full.q.startsWith(current.q)) full = current;
      if (!next || !sameSearch(current.q, q)) {
        if (full.seen) send(full);
        full = undefined;
      }
    }
    current = next;
    if (current) timer = setTimeout(flush, SEARCH_IDLE);
  };

  return { flush, track };
}
