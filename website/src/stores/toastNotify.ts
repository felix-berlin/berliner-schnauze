import { atom } from "nanostores";

export type ToastStatus = "error" | "info" | "success" | "warning";

export type ToastAction = {
  label: string;
  onClick: () => void;
  /** "Später": plain word, no underline; a toast with one has no close button. */
  secondary?: boolean;
};

export type ToastOptions = {
  actions?: readonly ToastAction[];
  /** Own icon of the fixed messages; otherwise the status icon. */
  icon?: "offline" | "online" | "update";
  /** `view-transition-name` of the toast: another surface (a dialog) can morph into it and back. */
  transitionName?: string;
  /** Replace and duplicate key: a toast with the same id is replaced in place. */
  id?: string;
  /** Shown at most once per session (sessionStorage), keyed by id, else title. */
  oncePerSession?: boolean;
  status: ToastStatus;
  text?: string;
  title: string;
};

/** A queued toast: `key` is the internal identity, `rev` counts in-place replacements. */
export type Toast = ToastOptions & { key: string; rev: number };

/** Oldest first: the newest toast sits at the bottom of the stack. */
export const $toastNotify = atom<Toast[]>([]);

/** Desktop shows at most three toasts, mobile only the newest; the rest sit behind "+ n". */
export const STACK_LIMIT = { desktop: 3, mobile: 1 } as const;

const ONCE_PREFIX = "toast-once:";

export const supportsPopover = (): boolean =>
  Object.prototype.hasOwnProperty.call(HTMLElement.prototype, "popover");

/** SPEC E: only a success toast without actions closes by itself. */
export const autoCloses = (toast: Pick<ToastOptions, "actions" | "status">): boolean =>
  toast.status === "success" && !toast.actions?.length;

/** SPEC F: errors go to the assertive live region, everything else to the polite one. */
export const liveRegion = (status: ToastStatus): "assertive" | "polite" =>
  status === "error" ? "assertive" : "polite";

/** Splits the queue into the toasts shown and the number of older ones behind "+ n". */
export const splitStack = <T>(toasts: readonly T[], limit: number) => {
  const hidden = Math.max(0, toasts.length - limit);
  return { hidden, shown: toasts.slice(hidden) };
};

// Blocked storage (privacy settings) throws: then the memory set keeps it once per page load.
const seenInMemory = new Set<string>();

const seenThisSession = (name: string): boolean => {
  if (seenInMemory.has(name)) return true;
  try {
    return sessionStorage.getItem(ONCE_PREFIX + name) !== null;
  } catch {
    return false;
  }
};

const markSeen = (name: string): void => {
  seenInMemory.add(name);
  try {
    sessionStorage.setItem(ONCE_PREFIX + name, "1");
  } catch {
    // the memory set covers this page load
  }
};

/** Queues a toast. Returns false when nothing new is shown (no popover support, duplicate, once per session). */
export const createToastNotify = (options: ToastOptions): boolean => {
  if (!supportsPopover()) return false;

  const onceName = options.id ?? options.title;
  if (options.oncePerSession && seenThisSession(onceName)) return false;

  const current = $toastNotify.get();
  const sameContent = (t: Toast) =>
    t.title === options.title && t.text === options.text && t.status === options.status;

  if (options.id !== undefined) {
    const index = current.findIndex((t) => t.id === options.id);
    const old = current[index];
    if (old) {
      if (sameContent(old)) return false;
      const next = [...current];
      next[index] = { ...options, key: old.key, rev: old.rev + 1 };
      $toastNotify.set(next);
      return true;
    }
  } else if (current.some((t) => t.title === options.title && t.text === options.text)) {
    // SPEC E: the same title and text is not shown twice, whatever its id or status.
    return false;
  }

  if (options.oncePerSession) markSeen(onceName);
  $toastNotify.set([...current, { ...options, key: crypto.randomUUID(), rev: 0 }]);
  return true;
};

export const removeToast = (key: string): void => {
  $toastNotify.set($toastNotify.get().filter((t) => t.key !== key));
};

/** Removes the toast with this caller id, if it is shown. */
export const dismissToast = (id: string): void => {
  $toastNotify.set($toastNotify.get().filter((t) => t.id !== id));
};
