import type {
  CollectionBeforeChangeHook,
  CollectionBeforeOperationHook,
  GlobalBeforeChangeHook,
  GlobalBeforeOperationHook,
  GlobalConfig,
} from "payload";

import { APIError } from "payload";

import { hasSchedule } from "../lib/schedule";

const DRAFT_ONLY_MSG = 'Über MCP nur als Entwurf speichern: "draft": true setzen.';
const NO_PUBLISH_MSG = `${DRAFT_ONLY_MSG.slice(0, -1)} und kein "_status": "published".`;

/**
 * Documents of the drafts-enabled collections reached through the MCP endpoint (`mcp.ts`) never go live (except through
 * the approved tools in `lib/mcpPublish.ts` and `lib/mcpMergeWords.ts`, which run on their own local request): a write that publishes, or
 * that edits a published document without `draft: true`, is refused. The MCP tools default to `draft: false` and take `_status` as an argument,
 * so a leaked key could otherwise change the public site. `req.payloadAPI === "MCP"` is the documented way to tell
 * plugin-triggered calls apart (the plugin sets it on every request; the tools pass `req` on to the Local API).
 */
export const mcpDraftOnly: CollectionBeforeChangeHook = ({ data, req }) => {
  if (req.payloadAPI === "MCP" && data._status === "published") {
    throw new APIError(NO_PUBLISH_MSG, 403);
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
    throw new APIError(DRAFT_ONLY_MSG, 403);
  }
  if (await hasSchedule(req, args.collection.config.slug, (args as { id?: number | string }).id)) {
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
    throw new APIError(DRAFT_ONLY_MSG, 403);
  return args;
};

const mcpGlobalNoPublish: GlobalBeforeChangeHook = ({ data, req }) => {
  if (req.payloadAPI === "MCP" && data._status === "published")
    throw new APIError(NO_PUBLISH_MSG, 403);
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

type Credited = { id?: string | null; contributorName?: string | null };
/** Word lists whose rows can carry a public contributor credit. */
export const CREDITED_ARRAYS = ["examples", "facts", "related"] as const;

/**
 * `contributorName` (a public credit) is hidden from MCP, and an MCP update replaces `examples` / `facts` / `related`
 * wholesale (the row `id` is optional in the tool schema), so the credit of every row would be lost. Merge it back from the stored
 * document by row index; a row beyond the old length has none. Moving or deleting rows through MCP can therefore shift
 * a credit to its neighbour: the editors review MCP drafts before publishing. `updateWordsBulk` sends the ids of the rows
 * it keeps, so there the credit follows the row.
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
    // Payload has given every row an id by now, so only a known one tells.
    const byId = rows.some((row: Credited) => stored.some((s) => s.id === row.id));
    data[field] = rows.map((row: Credited, index) => {
      const old = byId ? stored.find((s) => s.id === row.id) : stored[index];
      return Object.assign({}, row, { contributorName: old?.contributorName ?? null });
    });
  }
  return data;
};
