import { safeGetJson, safeSet } from "@utils/safeStorage.ts";
// Named import: the linter takes `z.catch` for `Promise.catch`.
import { catch as fallback } from "zod/mini";
import * as z from "zod/mini";

/** Ids of the Jeschichten this device reported ("Jemeldet" in the menu); kept in this browser only. */
const KEY = "bs-reported-stories";
const MAX = 200;

const list = fallback(z.array(z.unknown()), []);
const storedId = z.string();

export const readReported = (): string[] =>
  list.parse(safeGetJson(KEY)).filter((id): id is string => storedId.safeParse(id).success);

export const rememberReported = (id: string): void => {
  const kept = readReported().filter((known) => known !== id);
  safeSet(KEY, JSON.stringify([...kept, id].slice(-MAX)));
};
