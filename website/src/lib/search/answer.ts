import type { WordDb } from "@services/wordSearchDb";

import type { SearchEntry } from "./types";

import { terms } from "./query";
import { runSearch, type SearchContext } from "./run";
import { EMPTY_STATE } from "./state";

const MEINSTE_MAX = 3;

/** `runSearch` for the short lists (start page, header search): there, sound-alikes are „Meinste“ and never hits. */
export async function answerQuery(
  db: WordDb,
  entries: SearchEntry[],
  q: string,
  ctx: SearchContext,
) {
  // Without letters runSearch returns the whole A–Z list: here that is no hit.
  const result = terms(q).length
    ? await runSearch(db, entries, { ...EMPTY_STATE, q }, ctx)
    : undefined;
  const all = (result?.rows ?? []).flatMap((row) => (row.kind === "hit" ? [row.hit] : []));
  const hits = all.filter(({ tier }) => tier < 5);
  const alike = all.length ? all.map(({ entry }) => entry) : (result?.suggestions ?? []);
  return {
    hits,
    /** What the hits answer: the query, maybe without its articles. */
    marks: result?.q ?? "",
    meinste: hits.length ? [] : alike.slice(0, MEINSTE_MAX),
    /** As on the search page, with sound-alikes. */
    total: result?.total ?? 0,
    /** The words of an unknown sentence that have an entry of their own. */
    words: (result?.sentence ?? []).flatMap((w) => (w.hits.length ? [w.term] : [])),
  };
}
