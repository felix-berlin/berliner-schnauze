// „Was ist neu“ overview behaviour (SPEC D): the „Nur größere Änderungen“ switch and the year jumps.
// Hooks are data attributes only: [data-changelog-switch], entries [data-kind], months [data-month], year links
// [data-year-link]. Runs once per page load (astro:page-load in pages/changelog/index.astro).

/** The query parameter the switch writes (SPEC B). */
export const MAJOR_ONLY = { key: "nur", value: "groesser" } as const;

/** Hide patches, and the months left without an entry, or show them all again. */
export const applyMajorOnly = (root: ParentNode, on: boolean): void => {
  root.querySelector("[data-changelog-switch]")?.setAttribute("aria-checked", String(on));
  for (const entry of root.querySelectorAll<HTMLElement>('[data-kind="patch"]')) entry.hidden = on;
  for (const month of root.querySelectorAll<HTMLElement>("[data-month]"))
    month.hidden = on && !month.querySelector('[data-kind]:not([data-kind="patch"])');
};

/** `href` with the switch state in the query, the rest (hash, other params) kept. */
export const majorOnlyUrl = (href: string, on: boolean): string => {
  const url = new URL(href);
  if (on) url.searchParams.set(MAJOR_ONLY.key, MAJOR_ONLY.value);
  else url.searchParams.delete(MAJOR_ONLY.key);
  return url.href;
};

/**
 * Open the closed year that holds `#j<year>` or `#v<version>`. Returns the target, or undefined when the hash names
 * nothing on the page (or is malformed, e.g. `#%E0` from a broken shared link).
 */
export const revealTarget = (doc: Document, hash: string): HTMLElement | undefined => {
  let id: string;
  try {
    id = decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return undefined;
  }
  const target = id ? doc.getElementById(id) : null;
  if (!target) return undefined;
  const details = target.closest("details");
  if (details && !details.open) details.open = true;
  return target;
};

export const initChangelogOverview = (doc: Document = document): void => {
  const button = doc.querySelector<HTMLButtonElement>("[data-changelog-switch]");
  if (button) {
    // Without JS the switch would do nothing, so the server renders it hidden.
    button.hidden = false;
    const params = new URL(doc.location.href).searchParams;
    applyMajorOnly(doc, params.get(MAJOR_ONLY.key) === MAJOR_ONLY.value);
    button.addEventListener("click", () => {
      const on = button.getAttribute("aria-checked") !== "true";
      applyMajorOnly(doc, on);
      history.replaceState(history.state, "", majorOnlyUrl(doc.location.href, on));
    });
  }

  const links = doc.querySelectorAll<HTMLAnchorElement>("[data-year-link]");
  for (const link of links) {
    // Open the year before the hash navigation runs; the navigation itself stays with the browser and the
    // ClientRouter (a manual pushState would copy the router's history index and break Forward).
    link.addEventListener("click", () => {
      const target = revealTarget(doc, link.hash);
      if (!target) return;
      for (const other of links) other.removeAttribute("aria-current");
      link.setAttribute("aria-current", "location");
      // After the router's navigation, which resets the focus.
      setTimeout(() => focusSummary(target));
    });
  }
  // Back and Forward between year hashes: open and scroll again. One function, so page loads never add it twice.
  window.addEventListener("hashchange", onHashChange);

  // A deep link (`#j2024`, or `#v3.2.0` from „Alle Versionen“) into a closed year: open it, then scroll there.
  jumpTo(doc, doc.location.hash);
};

const jumpTo = (doc: Document, hash: string) => {
  const target = revealTarget(doc, hash);
  if (!target) return;
  target.scrollIntoView({ block: "start" });
  focusSummary(target);
};

const onHashChange = () => jumpTo(document, location.hash);

// An older year (`<details>`) focuses its summary (SPEC D); the open current year and `#v` entries have nothing to focus.
const focusSummary = (target: HTMLElement) =>
  (target.matches("details") ? target.querySelector("summary") : null)?.focus({
    preventScroll: true,
  });
