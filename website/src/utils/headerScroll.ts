// Header hides on the way down and returns on the way up (SPEC F). --site-header-offset tells the
// sticky parts how much room the header takes right now; --site-header-height stays the real height.

const ALWAYS_VISIBLE = 80; // px from the top
const HIDE_AFTER = 8; // px of downward movement
const SCROLL_KEYS = new Set([" ", "ArrowDown", "ArrowUp", "End", "Home", "PageDown", "PageUp"]);
export const HEADER_TOGGLE_EVENT = "site-header:toggle";

export function initHeaderScroll(header: HTMLElement): void {
  const root = document.documentElement;
  const scrollTop = () =>
    Math.min(Math.max(0, window.scrollY), Math.max(0, root.scrollHeight - window.innerHeight));
  let last = scrollTop();
  let down = 0;

  const set = (hidden: boolean) => {
    if ((header.dataset.state === "hidden") === hidden) return;
    if (hidden) {
      header.dataset.state = "hidden";
      root.style.setProperty("--site-header-offset", "0px");
    } else {
      delete header.dataset.state;
      root.style.removeProperty("--site-header-offset");
    }
    window.dispatchEvent(new Event(HEADER_TOGGLE_EVENT));
  };

  // :focus-visible alone is not enough: WebKit draws a focus restored after a tap or click that way too.
  let pointer = false;
  window.addEventListener("pointerdown", () => (pointer = true), { capture: true, passive: true });
  window.addEventListener(
    "keydown",
    (event) => {
      if (!SCROLL_KEYS.has(event.key)) pointer = false; // scrolling by key says nothing about the focus
    },
    { capture: true },
  );

  // Menu open, quick search open or keyboard focus inside: stay.
  const held = () =>
    header.querySelector(":popover-open, dialog[open]") !== null ||
    (!pointer && header.querySelector(":focus-visible") !== null);

  window.addEventListener(
    "scroll",
    () => {
      const y = scrollTop();
      const delta = y - last;
      last = y;
      down = delta > 0 ? down + delta : 0;
      if (y <= ALWAYS_VISIBLE || delta < 0) set(false);
      else if (down >= HIDE_AFTER && header.dataset.state !== "hidden" && !held()) set(true);
    },
    { passive: true },
  );

  header.addEventListener("focusin", (event) => {
    if (!pointer && (event.target as Element).matches(":focus-visible")) set(false);
  });

  // The header is persisted across navigations: show it and forget the old page's position.
  document.addEventListener("astro:page-load", () => {
    last = scrollTop();
    down = 0;
    set(false);
  });
}
