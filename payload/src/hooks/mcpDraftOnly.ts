import type {
  CollectionBeforeChangeHook,
  CollectionBeforeOperationHook,
  GlobalBeforeChangeHook,
  GlobalBeforeOperationHook,
  GlobalConfig,
} from "payload";

import { APIError } from "payload";

import { hasSchedule } from "../lib/mcpPublish";

/**
 * Documents of the drafts-enabled collections reached through the MCP endpoint (`mcp.ts`) never go live: a write that
 * publishes, or that edits a published document without `draft: true`, is refused. The MCP tools default to `draft: false` and take `_status` as an argument,
 * so a leaked key could otherwise change the public site. `req.payloadAPI === "MCP"` is the documented way to tell
 * plugin-triggered calls apart (the plugin sets it on every request; the tools pass `req` on to the Local API).
 */
export const mcpDraftOnly: CollectionBeforeChangeHook = ({ data, req }) => {
  if (req.payloadAPI === "MCP" && data._status === "published") {
    throw new APIError(
      'Über MCP nur als Entwurf speichern: "draft": true setzen und kein "_status": "published".',
      403,
    );
  }
  return data;
};

/**
 * An MCP update must save as a draft version: with `draft: false` plus `_status: "draft"` the beforeChange check above
 * passes, but Payload writes the main row and so unpublishes and overwrites the live document (also in bulk via `where`).
 * Only beforeOperation sees `args.draft`. A pending schedulePublish job would publish the saved draft unreviewed, so
 * such a document is refused too (a bulk update refuses as soon as the collection has any pending job).
 */
export const mcpUpdateDraftOnly: CollectionBeforeOperationHook = async ({
  args,
  operation,
  req,
}) => {
  if (req.payloadAPI !== "MCP" || operation !== "update") return args;
  if (args.draft !== true) {
    throw new APIError('Über MCP nur als Entwurf speichern: "draft": true setzen.', 403);
  }
  const slug = args.collection.config.slug;
  if (
    args.collection.config.versions?.drafts &&
    (await hasSchedule(req, slug as never, (args as { id?: number | string }).id))
  ) {
    throw new APIError(
      "Geplante Veröffentlichung vorhanden: ein Entwurf würde ungeprüft live gehen. Erst im Admin entfernen.",
      403,
    );
  }
  return args;
};

/** The plugin's global update tool passes `draft` through and defaults it to false: same rule as for collections. */
const mcpGlobalDraftOnly: GlobalBeforeOperationHook = ({ args, operation, req }) => {
  if (req.payloadAPI === "MCP" && operation === "update" && args?.draft !== true)
    throw new APIError('Über MCP nur als Entwurf speichern: "draft": true setzen.', 403);
  return args;
};

const mcpGlobalNoPublish: GlobalBeforeChangeHook = ({ data, req }) => {
  if (req.payloadAPI === "MCP" && data._status === "published")
    throw new APIError(
      'Über MCP nur als Entwurf speichern: "draft": true setzen und kein "_status": "published".',
      403,
    );
  return data;
};

/** An editable site-text global with drafts: a save is reviewed before it goes live, MCP may only write drafts. */
export const withDrafts = (global: GlobalConfig): GlobalConfig => ({
  ...global,
  versions: { drafts: true },
  hooks: {
    ...global.hooks,
    beforeOperation: [...(global.hooks?.beforeOperation ?? []), mcpGlobalDraftOnly],
    beforeChange: [...(global.hooks?.beforeChange ?? []), mcpGlobalNoPublish],
  },
});

type Credited = { contributorName?: string | null };
const CREDITED_ARRAYS = ["examples", "facts", "related"] as const;

/**
 * `contributorName` (a public credit) is hidden from MCP, and the MCP tool schema has no row `id`, so an MCP update
 * replaces `examples` / `facts` / `related` wholesale and the credit of every row would be lost. Merge it back from the stored
 * document by row index; a row beyond the old length has none. Moving or deleting rows through MCP can therefore shift
 * a credit to its neighbour: the editors review MCP drafts before publishing.
 */
export const mcpKeepCredits: CollectionBeforeChangeHook = ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (req.payloadAPI !== "MCP" || operation !== "update") return data;
  for (const field of CREDITED_ARRAYS) {
    const rows: unknown = data[field];
    if (!Array.isArray(rows)) continue;
    const stored: Credited[] = Array.isArray(originalDoc?.[field]) ? originalDoc[field] : [];
    data[field] = rows.map((row: Credited, index) =>
      Object.assign({}, row, { contributorName: stored[index]?.contributorName ?? null }),
    );
  }
  return data;
};
