import { safeGetJson, safeSet } from "@utils/safeStorage.ts";

/** Ids of the Jeschichten this device reported ("Jemeldet" in the menu); kept in this browser only. */
const KEY = "bs-reported-stories";
const MAX = 200;

export const readReported = (): string[] => {
  const parsed = safeGetJson(KEY);
  return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
};

export const rememberReported = (id: string): void => {
  const kept = readReported().filter((known) => known !== id);
  safeSet(KEY, JSON.stringify([...kept, id].slice(-MAX)));
};
