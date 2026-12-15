import type { Directive } from "vue";

import { HIDE_DELAY } from "@/directives/tooltip";

/**
 * Hovercard: an interactive preview card for a trigger (usually a link), opened on hover (after SHOW_DELAY) or focus.
 * The card is a `popover="hint"` placed with CSS Anchor Positioning (styles/components/_hovercard.scss), so it does
 * not close an open dropdown. It sits right after the trigger in the DOM: Tab moves from the trigger into the card.
 * Closes on leaving (HIDE_DELAY, time to cross the gap), on focus leaving, on Esc (focus returns to the trigger) and
 * on a click outside. A non-modal dialog: `role="dialog"` on the card, `aria-haspopup`, `aria-expanded` and
 * `aria-controls` on the trigger. Touch input is ignored, so a tap follows the link.
 *
 * modern-web-guidance (hovercard): `interestfor` would replace the hover/focus wiring, but ships only in Chrome
 * (floor: Firefox 146); revisit with the tooltip. Browsers without `popover="hint"` (Safari) treat it as "manual":
 * the timers, Esc and the outside click below then do what the light dismiss does natively.
 */

export const SHOW_DELAY = 300;

export type HovercardOptions = {
  /** Accessible name of the card, e.g. „Kurzinfo zu Budike“. */
  label: string;
  /** Fills the empty card on every opening. The signal aborts when the card closes, so late content can stop. */
  render: (card: HTMLElement, signal: AbortSignal) => void | Promise<void>;
};

type HovercardEl = HTMLElement & { _hovercard?: () => void };

let counter = 0;
// Closes the open card before another opens: popover="hint" does this natively, "manual" does not.
let closeOpen: (() => void) | undefined;

/** Attaches a hovercard to trigger. Returns the cleanup. */
export function attachHovercard(trigger: HTMLElement, options: HovercardOptions): () => void {
  const id = `hovercard-${++counter}`;
  const card = document.createElement("span"); // phrasing content: the trigger may sit in a paragraph
  card.id = id;
  card.className = "c-hovercard";
  card.setAttribute("popover", "hint");
  card.setAttribute("role", "dialog");
  card.style.setProperty("position-anchor", `--${id}`);
  trigger.style.setProperty("anchor-name", `--${id}`);
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", id);
  trigger.after(card);

  const attached = new AbortController();
  let opened: AbortController | undefined;
  let showTimer: number | undefined;
  let hideTimer: number | undefined;
  let refocusing = false;

  const clearTimers = () => {
    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
  };
  const inside = (node: EventTarget | null) =>
    node instanceof Node && (trigger.contains(node) || card.contains(node));

  const hide = () => {
    clearTimers();
    if (opened) card.hidePopover();
  };

  const show = () => {
    clearTimers();
    if (opened) return;
    closeOpen?.();
    opened = new AbortController();
    closeOpen = hide;
    const { signal } = opened;
    card.replaceChildren();
    card.setAttribute("aria-label", options.label);
    card.showPopover();
    trigger.setAttribute("aria-expanded", "true");
    document.addEventListener("click", (event) => !inside(event.target) && hide(), { signal });
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        const hadFocus = inside(document.activeElement);
        // The focus coming back must not reopen the card; Chrome already moves it to the trigger inside hidePopover().
        refocusing = hadFocus;
        hide();
        if (hadFocus && document.activeElement !== trigger) trigger.focus({ preventScroll: true });
        refocusing = false;
      },
      { capture: true, signal },
    );
    void options.render(card, signal);
  };

  // Every close ends here, also the native light dismiss of a hint popover (Esc, click outside, another hint).
  const onClosing = (event: Event) => {
    if ((event as ToggleEvent).newState !== "closed" || !opened) return;
    opened.abort();
    opened = undefined;
    if (closeOpen === hide) closeOpen = undefined;
    trigger.setAttribute("aria-expanded", "false");
  };

  const scheduleHide = () => {
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(hide, HIDE_DELAY);
  };

  const on = <K extends keyof HTMLElementEventMap>(
    target: HTMLElement,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ) => target.addEventListener(type, handler as EventListener, { signal: attached.signal });

  on(card, "beforetoggle", onClosing);
  on(trigger, "pointerenter", (event) => {
    if (event.pointerType === "touch") return;
    window.clearTimeout(hideTimer);
    if (!opened) showTimer = window.setTimeout(show, SHOW_DELAY);
  });
  on(trigger, "pointerleave", () => {
    window.clearTimeout(showTimer);
    if (opened) scheduleHide();
  });
  on(card, "pointerenter", () => window.clearTimeout(hideTimer));
  on(card, "pointerleave", scheduleHide);
  for (const el of [trigger, card]) {
    on(el, "focusin", () => !refocusing && show());
    on(el, "focusout", (event) => !inside(event.relatedTarget) && hide());
  }

  return () => {
    hide();
    attached.abort();
    card.remove();
    trigger.style.removeProperty("anchor-name");
    for (const name of ["aria-haspopup", "aria-expanded", "aria-controls"]) {
      trigger.removeAttribute(name);
    }
  };
}

/** `v-hovercard="{ label, render }"` for a trigger in a Vue template. */
export const vHovercard: Directive<HovercardEl, HovercardOptions> = {
  mounted: (el, binding) => (el._hovercard = attachHovercard(el, binding.value)),
  unmounted: (el) => el._hovercard?.(),
};
