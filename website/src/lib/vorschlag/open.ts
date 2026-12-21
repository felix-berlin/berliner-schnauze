import { $element, close, open } from "@stores/modal.ts";
import { dismissToast } from "@stores/toastNotify.ts";
import { vtDone } from "@utils/viewTransition.ts";
import { markRaw, nextTick } from "vue";

import { PAGE_PATH } from "./triggers.ts";

/** The one name the link, the dialog and the toast take in turn, so the browser morphs between them (SPEC I). */
export const SURFACE = "vorschlag-surface";
export const TOAST_ID = "vorschlag-send";

export type OpenOptions = {
  /** The toast "Noch ein Wort" was clicked: it becomes the dialog. */
  fromToast?: boolean;
  /** The link that was clicked; the dialog grows out of it and focus returns to it. */
  trigger?: HTMLElement | null;
  /** Topic slug to preselect in "Mehr zum Wort". */
  thema?: string;
  /** Search term for the word field. */
  word?: string;
};

const until = async (test: () => boolean, ms = 600): Promise<void> => {
  const end = Date.now() + ms;
  while (!test() && Date.now() < end) {
    // oxlint-disable-next-line no-await-in-loop
    await new Promise((r) => setTimeout(r, 16));
  }
};

let trigger: HTMLElement | null = null;
// True while the dialog holds the history entry pushed on open (the back button closes it, SPEC G1).
let ownEntry = false;
let ignorePop = false;

const dialog = () => $element.get();

// The entry the dialog pushed has the router's state (same URL, same index), so the ClientRouter would fetch and swap
// the page again on every close. The inline script in Layout.astro calls this before the router's listener and skips
// the router when it returns true.
const onPopState = (event: PopStateEvent): boolean => {
  const own =
    ignorePop || ownEntry || Boolean((event.state as { vorschlag?: boolean } | null)?.vorschlag);
  if (!own) return false;
  if (ignorePop) {
    ignorePop = false;
  } else if (ownEntry) {
    ownEntry = false;
    void closeVorschlag({ popped: true });
  }
  return true;
};

// A navigation of the ClientRouter (e.g. "Zur Wortseite") ends the dialog and its history entry with it.
const onBeforeSwap = (): void => {
  ownEntry = false;
  trigger = null;
  if (dialog()?.open) close();
};

/** Esc and a click on the backdrop go through the same animated close. */
const onCancel = (event: Event): void => {
  event.preventDefault();
  void closeVorschlag();
};

export type CloseOptions = { popped?: boolean; toToast?: () => void };

/** Closes the dialog without asking anything (the draft is already saved). With `toToast` it morphs into the toast. */
export const closeVorschlag = async ({
  popped = false,
  toToast,
}: CloseOptions = {}): Promise<void> => {
  const el = dialog();
  el?.removeEventListener("cancel", onCancel);
  const link = trigger;
  trigger = null;
  const run = async () => {
    if (link?.isConnected && !toToast) link.style.viewTransitionName = SURFACE;
    close();
    toToast?.();
    await nextTick();
    if (toToast) await nextTick();
  };
  if (!popped || toToast) await vtDone(run);
  else await run();
  if (link) {
    link.style.viewTransitionName = "";
    if (link.isConnected && !toToast) link.focus();
  }
  if (ownEntry && !popped) {
    ownEntry = false;
    ignorePop = true;
    history.back();
  }
};

/**
 * Opens the form as a modal from anywhere. On the page `/wort-vorschlagen` the form is already there: focus goes to
 * the word field instead. The `<dialog>` is the shared modal of the layout (`stores/modal.ts`).
 */
export const openVorschlag = async (options: OpenOptions = {}): Promise<void> => {
  if (location.pathname === PAGE_PATH) {
    document.querySelector<HTMLElement>("#vorschlag-word")?.focus();
    return;
  }
  const { default: Form } = await import("@components/VorschlagForm.vue");
  // The quick search is a dialog too: it makes room for this one.
  for (const other of document.querySelectorAll<HTMLDialogElement>("dialog[open]"))
    if (other !== dialog()) other.close();
  trigger = options.trigger ?? null;
  if (trigger) trigger.style.viewTransitionName = SURFACE;

  await vtDone(async () => {
    if (trigger) trigger.style.viewTransitionName = "";
    if (options.fromToast) dismissToast(TOAST_ID);
    open({
      props: {
        class: "c-vorschlag-modal",
        closeOnClickOutside: true,
        describedBy: "vorschlag-intro",
        labelledBy: "vorschlag-title",
        position: "sheet",
        showCloseButton: false,
        width: "",
      },
      view: {
        component: markRaw(Form),
        events: { close: () => void closeVorschlag() },
        props: { thema: options.thema ?? "", view: "modal", word: options.word ?? "" },
      },
    });
    await until(() => dialog()?.open === true);
  });

  dialog()?.addEventListener("cancel", onCancel);
  if (!ownEntry) {
    // Keep the router's own keys in the state, so its popstate handling still recognises the entry.
    history.pushState({ ...(history.state as object | null), vorschlag: true }, "");
    ownEntry = true;
  }
};

if (typeof window !== "undefined") {
  (window as { __vorschlagPop?: typeof onPopState }).__vorschlagPop = onPopState;
  document.addEventListener("astro:before-swap", onBeforeSwap);
}
