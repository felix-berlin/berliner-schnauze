import { DUPLICATE_MIN, findExact, normalizeWord } from "./form.ts";

export type Known = { label: string; slug: string };

export const DUPLICATE_DELAY = 400;

/**
 * SPEC G1: while the visitor types in the word field, look the word up 400 ms after the last key, from 3 characters
 * on, and report the exact hit (or null). A slower answer for an older term is dropped.
 */
export const createDuplicateCheck = (
  lookup: (term: string) => Promise<Known[]>,
  report: (hit: Known | null) => void,
  delay = DUPLICATE_DELAY,
) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let latest = "";

  const input = (term: string): void => {
    clearTimeout(timer);
    latest = normalizeWord(term);
    if (latest.length < DUPLICATE_MIN) return report(null);
    const asked = latest;
    timer = setTimeout(() => {
      lookup(term)
        .then((hits) => {
          if (asked === latest) report(findExact(term, hits) ?? null);
        })
        // The check is a convenience: a failed lookup never blocks the form.
        .catch(() => {
          if (asked === latest) report(null);
        });
    }, delay);
  };
  const cancel = (): void => {
    clearTimeout(timer);
    latest = "";
  };
  return { cancel, input };
};
