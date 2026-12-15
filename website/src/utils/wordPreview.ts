// `?raw` yields the SVG string; the unplugin-icons astro types declare every ~icons import a component.
import playSvg from "~icons/lucide/play?raw";

import type { WordPreview } from "@/pages/api/word-preview.ts";

/**
 * The magazin word preview (SPEC F „Wortvorschau“): a non-modal dialog under a word link, desktop only.
 * Opens on hover (300ms delay) or focus; closes on Esc, on leaving and on a click outside. The dialog is inserted
 * right after the link, so Tab moves from the link into it. Its data loads on opening; without data it shows the
 * word and „Zur Wortseite“. On mobile nothing is set up: a tap on the link opens the word page.
 */

export const HOVER_DELAY = 300;
const LEAVE_DELAY = 150; // time to cross the 10px gap between link and dialog
const DESKTOP = "(min-width: 50.5rem)"; // SPEC A: desktop layout from 808px

type Options = {
  isDesktop?: () => boolean;
  load?: (slug: string) => Promise<WordPreview | null>;
};

const fetchPreview = async (slug: string): Promise<WordPreview | null> => {
  const res = await fetch(`/api/word-preview?slug=${encodeURIComponent(slug)}`);
  return res.ok ? ((await res.json()) as WordPreview) : null;
};

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};

const PLAY_ICON = (playSvg as unknown as string).replace("<svg", '<svg aria-hidden="true"');

let teardown: AbortController | undefined;

/** Removes the preview listeners of the previous page (a view transition keeps document listeners alive). */
export const stopWordPreview = (): void => teardown?.abort();

/** Sets up the preview for every word link (`a[data-word]`) in root. Returns the cleanup. */
export const initWordPreview = (root: HTMLElement, options: Options = {}): (() => void) => {
  teardown?.abort();
  const controller = new AbortController();
  teardown = controller;
  const { isDesktop = () => window.matchMedia(DESKTOP).matches, load = fetchPreview } = options;
  // shortcut: decided once per page load; a window resized across 808px keeps its mode until the next navigation.
  if (!isDesktop()) return () => controller.abort();

  const signal = controller.signal;
  const links = [...root.querySelectorAll<HTMLAnchorElement>("a[data-word]")];
  links.forEach((link) => {
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-expanded", "false");
  });

  let open: { link: HTMLAnchorElement; panel: HTMLElement } | null = null;
  let hoverTimer: number | undefined;
  let leaveTimer: number | undefined;
  signal.addEventListener("abort", () => {
    window.clearTimeout(hoverTimer);
    window.clearTimeout(leaveTimer);
  });

  const inside = (node: EventTarget | null) =>
    !!open && node instanceof Node && (open.link.contains(node) || open.panel.contains(node));

  const close = () => {
    window.clearTimeout(leaveTimer);
    if (!open) return;
    open.link.setAttribute("aria-expanded", "false");
    open.link.removeAttribute("aria-controls");
    open.panel.remove();
    open = null;
  };

  const place = (link: HTMLAnchorElement, panel: HTMLElement) => {
    const box = root.getBoundingClientRect();
    const rect = link.getBoundingClientRect();
    const width = panel.offsetWidth || 280;
    const left = Math.max(0, Math.min(rect.left - box.left - 12, box.width - width));
    panel.style.insetInlineStart = `${left}px`;
    panel.style.insetBlockStart = `${rect.bottom - box.top + 10}px`;
  };

  const show = async (link: HTMLAnchorElement) => {
    if (open?.link === link) return;
    close();
    const word = link.textContent?.trim() ?? "";
    const panel = el("span", undefined, "preview");
    panel.id = `vorschau-${link.dataset.word}`;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", `Kurzinfo zu ${word}`);
    const name = el("b", word);
    const more = el("a", "Zur Wortseite");
    more.href = link.href;
    panel.append(name, more);
    link.after(panel);
    link.setAttribute("aria-expanded", "true");
    link.setAttribute("aria-controls", panel.id);
    open = { link, panel };
    place(link, panel);

    // SPEC F: without data the preview keeps the word and „Zur Wortseite“; the cause still goes to the console.
    const data = await load(link.dataset.word ?? "").catch((error: unknown) => {
      console.debug("[magazin] word preview failed", error);
      return null;
    });
    if (open?.panel !== panel || !data) return;
    name.textContent = data.word;
    panel.setAttribute("aria-label", `Kurzinfo zu ${data.word}`);
    const rows: HTMLElement[] = [];
    if (data.type) rows.push(el("small", data.type));
    if (data.translation) rows.push(el("span", data.translation, "translation"));
    name.after(...rows);
    if (data.audio) {
      const play = el("button");
      play.type = "button";
      play.setAttribute("aria-label", `${data.word} anhören`);
      play.innerHTML = PLAY_ICON;
      const audio = data.audio;
      // An audio file that does not load leaves no dead button behind.
      play.addEventListener(
        "click",
        () =>
          void new Audio(audio).play().catch(() => {
            play.disabled = true;
          }),
      );
      name.after(play);
    }
  };

  const wordLink = (target: EventTarget | null) =>
    target instanceof Element ? target.closest<HTMLAnchorElement>("a[data-word]") : null;

  // Every listener ends with the controller (teardown on the next page or init).
  const on = <K extends keyof DocumentEventMap>(
    target: Document | HTMLElement,
    type: K,
    handler: (event: DocumentEventMap[K]) => void,
  ) => target.addEventListener(type, handler as EventListener, { signal });

  on(root, "mouseover", (event) => {
    if (inside(event.target)) window.clearTimeout(leaveTimer);
    const link = wordLink(event.target);
    if (!link || open?.link === link) return;
    window.clearTimeout(hoverTimer);
    hoverTimer = window.setTimeout(() => void show(link), HOVER_DELAY);
  });
  on(root, "mouseout", (event) => {
    if (wordLink(event.target)) window.clearTimeout(hoverTimer);
    if (!open || inside(event.relatedTarget) || !inside(event.target)) return;
    leaveTimer = window.setTimeout(close, LEAVE_DELAY);
  });
  on(root, "focusin", (event) => {
    const link = wordLink(event.target);
    if (link) void show(link);
  });
  on(root, "focusout", (event) => {
    if (open && !inside(event.relatedTarget)) close();
  });
  on(document, "keydown", (event) => {
    if (event.key !== "Escape" || !open) return;
    const { link } = open;
    const hadFocus = inside(document.activeElement);
    close();
    if (hadFocus) link.focus({ preventScroll: true });
    // Focus returns to the link: keep it from reopening the dialog right away.
    if (open) close();
  });
  on(document, "click", (event) => {
    if (open && !inside(event.target)) close();
  });

  return () => {
    close();
    controller.abort();
  };
};
