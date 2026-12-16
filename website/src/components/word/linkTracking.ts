import { trackEvent } from "@utils/analytics";
import { onPage } from "@utils/pageLifecycle.ts";

/**
 * Matomo: a click on a link to another word inside the word page, named by the `data-section` around it, so the
 * report shows which part of the page sends visitors on. Other pages are skipped (the bundled script also runs
 * there after a client-side navigation). Returns the cleanup.
 */
export const initWordLinkTracking = (root: Document | HTMLElement = document): (() => void) => {
  const page = root.querySelector<HTMLElement>(".o-word-v18");
  if (!page) return () => {};
  const onClick = (e: Event) => {
    const link = (e.target as Element | null)?.closest<HTMLElement>('a[href^="/wort/"]');
    if (!link) return;
    trackEvent(
      "Word",
      "Internal link",
      link.closest<HTMLElement>("[data-section]")?.dataset["section"] ?? "andere",
    );
  };
  page.addEventListener("click", onClick);
  return () => page.removeEventListener("click", onClick);
};

/** ClientRouter lifecycle, like `watchContributeTriggers`. Returns the removal of both listeners. */
export const watchWordLinkTracking = (doc: Document = document): (() => void) =>
  onPage(() => initWordLinkTracking(doc), { doc });
