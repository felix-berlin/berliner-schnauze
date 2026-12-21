import { safeGetJson, safeSet } from "@utils/safeStorage.ts";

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
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null
      ? { ...emptyForm(), ...(parsed as Partial<VorschlagForm>) }
      : null;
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
  const parsed = safeGetJson(PROFILE_KEY) as Partial<VorschlagProfile> | undefined;
  return parsed && (parsed.name || parsed.email)
    ? { email: parsed.email ?? "", name: parsed.name ?? "" }
    : null;
};

export const saveProfile = (profile: VorschlagProfile): void =>
  safeSet(
    PROFILE_KEY,
    profile.name.trim() || profile.email.trim() ? JSON.stringify(profile) : null,
  );

export const forgetProfile = (): void => safeSet(PROFILE_KEY, null);
