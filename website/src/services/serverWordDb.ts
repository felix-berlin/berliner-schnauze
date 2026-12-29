import type { SearchEntry } from "@lib/search/types";

import { buildWordDb, type WordDb } from "@services/wordSearchDb.ts";

const dbs = new WeakMap<SearchEntry[], Promise<WordDb>>();

/**
 * Server-side full-text index over the same entries the browser gets, built once per entries array: `getSearchIndexEntries`
 * returns the same array until a word changes, so an unchanged index is never rebuilt.
 */
export const getServerWordDb = (entries: SearchEntry[]): Promise<WordDb> => {
  let db = dbs.get(entries);
  if (!db) {
    db = buildWordDb(entries);
    dbs.set(entries, db);
    db.catch(() => dbs.delete(entries)); // a failed build is retried by the next request
  }
  return db;
};
