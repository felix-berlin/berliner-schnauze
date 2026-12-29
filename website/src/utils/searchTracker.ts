import { setMatomoSearch } from "@utils/analytics";

type Typed = { at: number; q: string; seen: boolean; sent: boolean; total: number };

/** Without a further key press the query counts after this time (ms); leaving the page counts it at once. */
export const SEARCH_IDLE = 10_000;
/** A cleared or replaced query counts only if its answer stood at least this long (ms). */
export const SEARCH_SEEN = 1000;
/** Single letters are never a search, only its beginning. */
const MIN_LETTERS = 2;

/** Growing, shortening and correcting a query belong to one search; a new beginning starts the next one. */
const sameSearch = (a: string, b: string): boolean =>
  a.slice(0, MIN_LETTERS).toLowerCase() === b.slice(0, MIN_LETTERS).toLowerCase();

/**
 * Matomo site search without half-typed queries: everything typed in one go counts once, as it stood in the end.
 * `track` takes every shown answer, `flush` sends what is still open.
 */
export function createSearchTracker(category: string) {
  let current: Typed | undefined;
  /** What stood before the visitor began to delete: the search, if they go on until the field is empty. */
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
    if (current) {
      current.seen ||= Date.now() - current.at >= SEARCH_SEEN;
      if (!full || !full.q.startsWith(current.q)) full = current;
    }
    if (q.length < MIN_LETTERS || !current || !sameSearch(current.q, q)) {
      if (full?.seen) send(full);
      full = undefined;
    }
    current =
      q.length < MIN_LETTERS ? undefined : { at: Date.now(), q, seen: false, sent: false, total };
    if (current) timer = setTimeout(flush, SEARCH_IDLE);
  };

  return { flush, track };
}
