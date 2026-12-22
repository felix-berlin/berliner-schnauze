/** What the 404 page reads out of the missing address. Everything here is rendered as text, never as HTML. */
const decode = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const cut = (value: string, max: number): string => {
  // By code point, so an emoji is never halved.
  const chars = Array.from(value);
  return chars.length > max ? `${chars.slice(0, max).join("")}…` : value;
};

/** The missing path without query, decoded, at most 60 characters. */
export const shownPath = (pathname: string): string => cut(decode(pathname), 60);

/** The word behind `/wort/<slug>` (hyphens as spaces), undefined for every other path. */
export const missingWord = (pathname: string): { full: string; short: string } | undefined => {
  const slug = /^\/wort\/([^/]+)\/?$/.exec(pathname)?.[1];
  if (!slug) return undefined;
  const full = decode(slug).replaceAll("-", " ").trim();
  return full ? { full, short: cut(full, 30) } : undefined;
};
