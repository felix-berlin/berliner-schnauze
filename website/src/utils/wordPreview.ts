// `?raw` yields the SVG string; the unplugin-icons astro types declare every ~icons import a component.
import playSvg from "~icons/lucide/play?raw";

import type { WordPreview } from "@/pages/api/word-preview.ts";

import { attachHovercard } from "@/directives/hovercard.ts";

/**
 * The magazin word preview (SPEC F „Wortvorschau“), desktop only: a hovercard (directives/hovercard.ts) on every
 * word link. It shows the word and „Zur Wortseite“ at once and adds type, translation and audio once its data has
 * loaded. On mobile nothing is set up: a tap on the link opens the word page.
 */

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

const renderPreview = async (
  card: HTMLElement,
  link: HTMLAnchorElement,
  load: NonNullable<Options["load"]>,
  signal: AbortSignal,
) => {
  const preview = el("span", undefined, "preview");
  preview.dataset.slot = "";
  const name = el("b", link.textContent?.trim());
  const more = el("a", "Zur Wortseite");
  more.href = link.href;
  preview.append(name, more);
  card.append(preview);

  // SPEC F: without data the preview keeps the word and „Zur Wortseite“; the cause still goes to the console.
  const data = await load(link.dataset.word ?? "").catch((error: unknown) => {
    console.debug("[magazin] word preview failed", error);
    return null;
  });
  if (signal.aborted || !data) return;
  name.textContent = data.word;
  card.setAttribute("aria-label", `Kurzinfo zu ${data.word}`);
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

let teardown: (() => void) | undefined;

/** Removes the previews of the previous page (a view transition swaps the article). */
export const stopWordPreview = (): void => {
  teardown?.();
  teardown = undefined;
};

/** Sets up the preview for every word link (`a[data-word]`) in root. Returns the cleanup. */
export const initWordPreview = (root: HTMLElement, options: Options = {}): (() => void) => {
  stopWordPreview();
  const { isDesktop = () => window.matchMedia(DESKTOP).matches, load = fetchPreview } = options;
  // shortcut: decided once per page load; a window resized across 808px keeps its mode until the next navigation.
  if (!isDesktop()) return () => {};

  const cleanups = [...root.querySelectorAll<HTMLAnchorElement>("a[data-word]")].map((link) =>
    attachHovercard(link, {
      label: `Kurzinfo zu ${link.textContent?.trim() ?? ""}`,
      render: (card, signal) => renderPreview(card, link, load, signal),
    }),
  );
  teardown = () => cleanups.forEach((cleanup) => cleanup());
  return stopWordPreview;
};
