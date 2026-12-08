// Rules of a source entry (`{ text?, url? }`) shared by the collections and the site's forms (`payload-app/sources`):
// no payload/next/config imports.

export const SOURCE_NEEDS_ONE = "Quelle: Text oder Link angeben.";
export const SOURCE_URL_INVALID = "Der Link muss mit http:// oder https:// beginnen.";

/** True for an absolute http(s) URL with a host (the same rule the word page applies before it makes an href); `javascript:`, `data:` and relative links are refused. */
export const isHttpUrl = (value: string): boolean => {
  try {
    const { hostname, protocol } = new URL(value);
    return (protocol === "http:" || protocol === "https:") && hostname !== "";
  } catch {
    return false;
  }
};

/** The refusal for one entry, or null when it is fine: at least one of text and url, and a url that is http(s). */
export const sourceError = (
  entry: { text?: unknown; url?: unknown } | null | undefined,
): string | null => {
  const text = typeof entry?.text === "string" ? entry.text.trim() : "";
  const url = typeof entry?.url === "string" ? entry.url.trim() : "";
  if (!text && !url) return SOURCE_NEEDS_ONE;
  return url && !isHttpUrl(url) ? SOURCE_URL_INVALID : null;
};

/**
 * The entries as plain `{ text?, url? }` rows: trimmed, blank halves omitted, rows with neither dropped. With
 * `onlyLinks` a link that is not http(s) is dropped too (display); without it every link is kept, so the validators
 * still see it (forms, adoption).
 */
export const compactSources = (
  entries: readonly { text?: string | null; url?: string | null }[] | null | undefined,
  onlyLinks = false,
): { text?: string; url?: string }[] =>
  (entries ?? []).flatMap((entry) => {
    const text = entry.text?.trim();
    const link = entry.url?.trim();
    const url = link && (!onlyLinks || isHttpUrl(link)) ? link : undefined;
    return text || url ? [{ ...(text && { text }), ...(url && { url }) }] : [];
  });
