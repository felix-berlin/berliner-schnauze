import type { CollectionBeforeChangeHook } from "payload";

import { APIError } from "payload";

// A browser drops tabs and line breaks inside a URL, so "/<tab>/evil.example" would become "//evil.example": no
// control or whitespace characters at all, and no "//" or "/\" at the start.
// oxlint-disable-next-line no-control-regex -- the control characters are what this rejects
export const INTERNAL_PATH = /^\/(?![/\\])[^\s\u0000-\u001F\u007F]*$/;

/**
 * Redirects have no drafts: a redirect made over MCP is live at once. It may point at a doc (which only counts while
 * public) or at a path on this site, never at another host: a leaked key could otherwise send visitors away.
 */
export const mcpRedirectGuard: CollectionBeforeChangeHook = ({ data, req }) => {
  if (req.payloadAPI !== "MCP") return data;
  const to = data.to as { type?: string; url?: string | null } | undefined;
  // Allowlist: an unexpected shape (no `to`, another `type`) is refused, not saved on the plugin's defaults.
  const ok =
    to?.type === "reference" || (to?.type === "custom" && INTERNAL_PATH.test(to.url ?? ""));
  if (!ok) {
    req.payload.logger.warn(
      { to },
      "[mcp] redirect refused: target is not a doc or a path on this site",
    );
    throw new APIError('Über MCP nur interne Ziele: eine URL, die mit "/" beginnt.', 403);
  }
  return data;
};
