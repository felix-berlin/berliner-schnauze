interface ScrollSpyOptions {
  navSelector: string;
  linkSelector: string;
  /** Class toggled on the active link; omit it when onActivate marks the link (aria-current). */
  activeClass?: string;
  getSectionId: (link: HTMLAnchorElement) => string | null | undefined;
  rootMargin?: string;
  onActivate?: (link: HTMLAnchorElement, nav: HTMLElement) => void;
}

// One observer per nav: re-running init after a View Transitions navigation must drop the
// previous page's observer, otherwise it keeps observing detached sections.
const observers = new Map<string, IntersectionObserver>();

export function initScrollSpy({
  navSelector,
  linkSelector,
  activeClass,
  getSectionId,
  rootMargin = "-20% 0px -70% 0px",
  onActivate,
}: ScrollSpyOptions): () => void {
  observers.get(navSelector)?.disconnect();
  observers.delete(navSelector);

  const nav = document.querySelector<HTMLElement>(navSelector);
  if (!nav) return () => {};

  const links = new Map<string, HTMLAnchorElement>();
  nav.querySelectorAll<HTMLAnchorElement>(linkSelector).forEach((link) => {
    const id = getSectionId(link);
    if (id) links.set(id, link);
  });

  const sections = [...links.keys()]
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);
  if (!sections.length) return () => {};

  let current: HTMLAnchorElement | null = null;
  let clickedId: string | undefined;
  let clickFallbackTimer: number | undefined;
  let scrollIdleTimer: number | undefined;
  const setActive = (id: string) => {
    const next = links.get(id) ?? null;
    if (next === current) return;
    if (activeClass) {
      current?.classList.remove(activeClass);
      next?.classList.add(activeClass);
    }
    current = next;
    if (next) onActivate?.(next, nav);
  };

  // IntersectionObserver can lag behind a fragment jump, especially when the target is short or near the page end.
  // Mark an explicitly chosen section immediately; the observer resumes tracking as the visitor scrolls.
  const onNavClick = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>(linkSelector);
    if (!link || !nav.contains(link)) return;
    const id = getSectionId(link);
    if (!id || !links.has(id)) return;
    clickedId = id;
    if (clickFallbackTimer !== undefined) window.clearTimeout(clickFallbackTimer);
    clickFallbackTimer = window.setTimeout(() => {
      clickedId = undefined;
      clickFallbackTimer = undefined;
    }, 1200);
    setActive(id);
  };
  nav.addEventListener("click", onNavClick);

  const onScroll = () => {
    if (!clickedId) return;
    if (scrollIdleTimer !== undefined) window.clearTimeout(scrollIdleTimer);
    scrollIdleTimer = window.setTimeout(() => {
      clickedId = undefined;
      scrollIdleTimer = undefined;
      if (clickFallbackTimer !== undefined) window.clearTimeout(clickFallbackTimer);
      clickFallbackTimer = undefined;
    }, 150);
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      const clicked = visible.find((entry) => entry.target.id === clickedId);
      if (clickedId && !clicked) return;
      const id = clicked?.target.id ?? visible[0]?.target.id;
      if (id) setActive(id);
    },
    { rootMargin },
  );

  sections.forEach((section) => observer.observe(section));
  observers.set(navSelector, observer);
  // Returns a stop function (a component unmounting under ClientRouter must not leave the observer on detached nodes).
  return () => {
    nav.removeEventListener("click", onNavClick);
    window.removeEventListener("scroll", onScroll);
    if (clickFallbackTimer !== undefined) window.clearTimeout(clickFallbackTimer);
    if (scrollIdleTimer !== undefined) window.clearTimeout(scrollIdleTimer);
    observer.disconnect();
    if (observers.get(navSelector) === observer) observers.delete(navSelector);
  };
}
