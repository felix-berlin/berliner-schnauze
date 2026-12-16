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

/** Matomo: one `Error / 404` event for the current page. */
export const trackNotFound = (): void =>
  trackEvent(
    "Error",
    "404",
    notFoundEventName(location.pathname, document.referrer, location.host),
  );
