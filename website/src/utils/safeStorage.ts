// Storage can be missing (SSR) or throw (blocked, full): every helper stays silent and falls back.

type Area = "local" | "session";
// Resolved inside each `try`: with blocked storage, reading the property itself throws.
const store = (area: Area) => (area === "local" ? localStorage : sessionStorage);

export const safeGet = (key: string, area: Area = "local"): string | null => {
  try {
    return store(area).getItem(key);
  } catch {
    return null;
  }
};

/** Stores `value`, or removes the key for `null`. False when the browser refuses; most callers treat it as a convenience. */
export const safeSet = (key: string, value: string | null, area: Area = "local"): boolean => {
  try {
    if (value === null) store(area).removeItem(key);
    else store(area).setItem(key, value);
    return true;
  } catch {
    return false;
  }
};

/** Parsed JSON of `key`, `undefined` when missing, blocked or malformed. */
export const safeGetJson = (key: string, area: Area = "local"): unknown => {
  try {
    const raw = safeGet(key, area);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
};
