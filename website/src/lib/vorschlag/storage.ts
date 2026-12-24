import { safeGetJson, safeSet } from "@utils/safeStorage.ts";
// Named import: the linter takes `z.catch` for `Promise.catch`.
import { catch as fallback } from "zod/mini";
import * as z from "zod/mini";

import { emptyForm, normalizeWord, type VorschlagForm, type VorschlagProfile } from "./form.ts";

const DRAFT_KEY = "vorschlag:draft";
const PROFILE_KEY = "vorschlag:profile";

// Blocked storage (private mode, policy) throws: the form then just works without a draft or remembered details.
const guard = <T>(fn: () => T, fallback: T): T => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

// Each field on its own: a broken one is dropped, the rest of the draft stays.
const str = fallback(z.string(), "");
const strings = fallback(z.array(z.string()), () => []);
const storedDraft = z.object({
  article: str,
  example: str,
  examples: strings,
  meaning: str,
  meanings: strings,
  origin: str,
  plural: str,
  sources: fallback(
    z.array(z.object({ id: z.number(), text: z.string(), url: z.string() })),
    () => [],
  ),
  spellings: str,
  themen: strings,
  word: str,
  wordType: str,
});
const storedProfile = z.object({ email: str, name: str });

const isBlank = (form: VorschlagForm): boolean =>
  JSON.stringify({ ...form, sources: [] }) === JSON.stringify(emptyForm()) &&
  !form.sources.some((s) => s.text.trim() || s.url.trim());

/**
 * Draft: sessionStorage, everything but name and e-mail (those only ever go through `saveProfile`).
 * Returns false when the browser refuses to store it (blocked storage).
 */
export const saveDraft = (form: VorschlagForm): boolean =>
  guard(() => {
    if (isBlank(form)) sessionStorage.removeItem(DRAFT_KEY);
    else sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    return true;
  }, false);

export const loadDraft = (): VorschlagForm | null =>
  guard(() => {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = storedDraft.safeParse(JSON.parse(raw));
    // Spread over the empty form: `isBlank` compares the keys in its order.
    return parsed.success ? { ...emptyForm(), ...parsed.data } : null;
  }, null);

export const clearDraft = (): void => guard(() => sessionStorage.removeItem(DRAFT_KEY), undefined);

export type Start = {
  /** "draft": the saved draft is open, "other": it belongs to another word and is offered, "none": a clean start. */
  bar: "draft" | "none" | "other";
  draft: VorschlagForm | null;
  form: VorschlagForm;
};

/** SPEC G2: no prefill or the same word loads the draft; another word starts clean and offers the draft. */
export const decideStart = (prefill: string, draft: VorschlagForm | null): Start => {
  const fresh = { ...emptyForm(), word: prefill.trim() };
  if (!draft) return { bar: "none", draft: null, form: fresh };
  const same = !prefill.trim() || normalizeWord(prefill) === normalizeWord(draft.word);
  return same ? { bar: "draft", draft, form: draft } : { bar: "other", draft, form: fresh };
};

/** Remembered name and e-mail: localStorage, only after the visitor agreed ("In diesem Browser merken"). */
export const loadProfile = (): VorschlagProfile | null => {
  const parsed = storedProfile.safeParse(safeGetJson(PROFILE_KEY)).data;
  return parsed && (parsed.name || parsed.email) ? parsed : null;
};

export const saveProfile = (profile: VorschlagProfile): void =>
  safeSet(
    PROFILE_KEY,
    profile.name.trim() || profile.email.trim() ? JSON.stringify(profile) : null,
  );

export const forgetProfile = (): void => safeSet(PROFILE_KEY, null);
