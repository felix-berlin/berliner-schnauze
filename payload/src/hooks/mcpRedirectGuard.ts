import type { CollectionBeforeChangeHook } from "payload";

import { APIError } from "payload";

/**
 * Redirects have no drafts: a redirect made over MCP is live at once. It may point at a doc (which only counts while
 * public) or at a path on this site, never at another host: a leaked key could otherwise send visitors away.
 */
// A browser drops tabs and line breaks inside a URL, so "/<tab>/evil.example" would become "//evil.example": no
// control or whitespace characters at all, and no "//" or "/\\" at the start.
// oxlint-disable-next-line no-control-regex -- the control characters are what this rejects
const INTERNAL_PATH = /^\/(?![/\\])[^\s\u0000-\u001F\u007F]*$/;

export const mcpRedirectGuard: CollectionBeforeChangeHook = ({ data, req }) => {
  const to = data.to as { type?: string; url?: string | null } | undefined;
  if (req.payloadAPI === "MCP" && to?.type === "custom" && !INTERNAL_PATH.test(to.url ?? ""))
    throw new APIError('Über MCP nur interne Ziele: eine URL, die mit "/" beginnt.', 403);
  return data;
};
