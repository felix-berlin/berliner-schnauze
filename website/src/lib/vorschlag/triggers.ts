export const PAGE_PATH = "/wort-vorschlagen";
const SITE_NAV = "header, footer, .c-main-menu";

/**
 * Every link to /wort-vorschlagen (search, word index, topic pages) opens the modal instead of navigating (SPEC B).
 * The site navigation (header, main menu, footer) goes to the page. The `href` stays, so the link works without JavaScript and for a new tab. `?wort=` fills the
 * word field; `data-thema` preselects a topic. One delegated listener per tab: no rewiring after a page swap.
 */
export const initVorschlagTriggers = (doc: Document = document): (() => void) => {
  const onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
      `a[href^="${PAGE_PATH}"]`,
    );
    if (
      !link ||
      link.closest(SITE_NAV) ||
      (link.target && link.target !== "_self") ||
      link.hasAttribute("download")
    )
      return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== PAGE_PATH) return;
    event.preventDefault();
    // The form chunk can fail to load (offline, a new deploy): the plain link still works then.
    // The dialog code (stores, form chunk) loads with the first click, not with every page.
    import("./open.ts")
      .then(({ openVorschlag }) =>
        openVorschlag({
          thema: link.dataset["thema"] ?? "",
          trigger: link,
          word: url.searchParams.get("wort") ?? "",
        }),
      )
      .catch(() => location.assign(link.href));
  };
  // Capture phase: the ClientRouter listens on the document too and navigates unless the click is already prevented.
  doc.addEventListener("click", onClick, true);
  return () => doc.removeEventListener("click", onClick, true);
};
