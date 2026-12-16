import { trackEvent } from "@utils/analytics";

/**
 * Event name of a 404: the missing path and where the visitor came from. Only an own referrer is named (by its
 * path, no query); a foreign one is just "extern", so no outside URL ends up in Matomo.
 */
export const notFoundEventName = (path: string, referrer: string, host: string): string => {
  if (!referrer) return `${path} <- direkt`;
  try {
    const from = new URL(referrer);
    return `${path} <- ${from.host === host ? from.pathname : "extern"}`;
  } catch {
    return `${path} <- extern`;
  }
};

/**
 * Matomo: one `Error / 404` event per 404 page view, also when ClientRouter swaps the 404 in. After such a soft
 * navigation `document.referrer` still names the first page of the tab, so the previous path is kept here instead.
 * Call once per tab from a script on every page. Returns the removal of the listener.
 */
export const watchNotFound = (doc: Document = document): (() => void) => {
  let previous: string | undefined;
  const onLoad = () => {
    if (doc.querySelector("[data-not-found]")) {
      const name =
        previous === undefined
          ? notFoundEventName(location.pathname, doc.referrer, location.host)
          : `${location.pathname} <- ${previous}`;
      trackEvent("Error", "404", name);
    }
    previous = location.pathname;
  };
  doc.addEventListener("astro:page-load", onLoad);
  return () => doc.removeEventListener("astro:page-load", onLoad);
};
