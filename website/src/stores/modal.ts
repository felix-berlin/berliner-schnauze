import { atom, map } from "nanostores";
import { markRaw, nextTick } from "vue";

type ModalProps = {
  /** The dialog's accessible name (screen readers announce it on open). */
  ariaLabel: string;
  class: string;
  closeOnClickOutside: boolean;
  /** Id of the element that describes the dialog (aria-describedby). */
  describedBy: string;
  /** Id of the heading that names the dialog (aria-labelledby); wins over `ariaLabel`. */
  labelledBy: string;
  position: string;
  showCloseButton: boolean;
  uid?: string | undefined;
  width: string;
};

type ModalView = {
  component?: object;
  events?: Record<string, (...args: unknown[]) => void>;
  props?: Record<string, unknown>;
};

type ModalSettings = {
  props?: Partial<ModalProps>;
  view?: ModalView;
};

const propsDefault: ModalProps = {
  ariaLabel: "",
  class: "",
  closeOnClickOutside: true,
  describedBy: "",
  labelledBy: "",
  position: "center",
  showCloseButton: true,
  uid: undefined,
  width: "800px",
};

export const $view = atom<ModalView>({});
export const $props = map<ModalProps>({ ...propsDefault });
export const $element = atom<HTMLDialogElement | null>(null);

let resetTimer: ReturnType<typeof setTimeout> | undefined;
// Set while open() waits for the modal island to hydrate; close() or the next open() drops it.
let stopWaiting: (() => void) | undefined;

export const open = (settings: ModalSettings) => {
  // A close just before must not wipe this view when its reset timer fires.
  clearTimeout(resetTimer);
  stopWaiting?.();
  // Start from the defaults: a skipped reset must not hand the last modal's class or close button to this one.
  $props.set({ ...propsDefault, ...settings.props });
  $view.set(markRaw(settings.view ?? {}));

  void nextTick(() => {
    const element = $element.get();
    if (element) return element.showModal();
    // The modal island has not hydrated yet: show it as soon as it registers.
    const off = $element.listen((el) => {
      if (!el) return;
      off();
      stopWaiting = undefined;
      el.showModal();
    });
    stopWaiting = () => {
      off();
      stopWaiting = undefined;
    };
  });
};

export const close = () => {
  stopWaiting?.();
  $element.get()?.close();
  resetModal();
};

/** Drops view and props at once (a page swap: the next page's modal hydrates against the defaults). */
export const clearModal = () => {
  clearTimeout(resetTimer);
  $view.set({});
  $props.set({ ...propsDefault });
};

export const resetModal = () => {
  // Give the animation time to finish
  if (typeof window !== "undefined") {
    clearTimeout(resetTimer);
    resetTimer = setTimeout(clearModal, 500);
  }
};
