import type { CollectionBeforeChangeHook } from "payload";

import { APIError } from "payload";

/**
 * Redirects have no drafts: a redirect made over MCP is live at once. It may point at a doc (which only counts while
 * public) or at a path on this site, never at another host: a leaked key could otherwise send visitors away.
 */
export const mcpRedirectGuard: CollectionBeforeChangeHook = ({ data, req }) => {
  const to = data.to as { type?: string; url?: string | null } | undefined;
  if (req.payloadAPI === "MCP" && to?.type === "custom" && !/^\/(?![/\\])/.test(to.url ?? ""))
    throw new APIError('Über MCP nur interne Ziele: eine URL, die mit "/" beginnt.', 403);
  return data;
};
