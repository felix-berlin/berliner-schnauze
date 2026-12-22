import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeOperationHook,
  CollectionConfig,
  GlobalAfterChangeHook,
  GlobalBeforeOperationHook,
  GlobalConfig,
  PayloadRequest,
} from "payload";

/** Collections whose changes show on the public site. Votes, reactions, stats and Bon games write all the time and are left out. */
export const STAMPED_COLLECTIONS: readonly string[] = [
  "words",
  "posts",
  "changelogs",
  "pages",
  "themen",
  "media",
  "word-types",
  "comments",
  "redirects", // plugin collection: it gets the hooks through `overrides` in `redirects.ts`, not `withCacheStamp`
];

export const STAMPED_GLOBALS: readonly string[] = [
  "navigation",
  "affiliate",
  "company",
  "home",
  "anki",
  "word-page",
  "support-page",
];

const STAMPED_KEY = "cacheStamped";

/**
 * Sets the `cache-stamp` global to now, in the transaction of the change (`req`), so the stamp only becomes visible
 * with the commit: a web container that empties its caches on seeing it then loads the new data, and a rolled-back
 * change leaves no stamp. Once per request, however many docs it touches.
 */
export const stampCacheChange = async (req: PayloadRequest): Promise<void> => {
  // `skipCacheStamp`: migrations older than the `cache_stamp` table seed through the Local API and set it.
  if (req.context[STAMPED_KEY] || req.context.skipCacheStamp) return;
  await req.payload.updateGlobal({
    data: { changedAt: new Date().toISOString() },
    req,
    slug: "cache-stamp",
  });
  // After the write: a failed write that the caller survives must not suppress the stamp of later docs.
  req.context[STAMPED_KEY] = true;
};

/**
 * Comments change without changing a public page: held for review, or a vote or report moving the counters
 * (`recountComment` updates the comment with `skipCommentHooks` on every one). Only a public comment appearing,
 * changing, or leaving (hidden by reports) counts.
 */
const commentIsPublicChange = (
  doc: { status?: string | null },
  previousDoc: { status?: string | null } | undefined,
  context: Record<string, unknown>,
): boolean => {
  if (doc.status !== "published" && previousDoc?.status !== "published") return false;
  return !(context.skipCommentHooks && previousDoc?.status === doc.status);
};

const DRAFT_SAVE_KEY = "cacheStampDraftSave";

/** afterChange gets no `draft` argument, only beforeOperation does: remember it for the save that follows. */
const rememberDraftSave: CollectionBeforeOperationHook = ({ args, collection, operation, req }) => {
  if (operation === "create" || operation === "update")
    req.context[`${DRAFT_SAVE_KEY}:${collection.slug}`] = args.draft === true;
  return args;
};

/**
 * A save that leaves the public site as it was: a new doc that is not published, or a draft version saved next to the
 * live one (`draft: true`, the main row stays). Unpublishing writes the main row (`draft: false`) and still stamps.
 */
const changesNothingLive = (
  collection: CollectionConfig,
  operation: string,
  doc: { _status?: string | null },
  context: Record<string, unknown>,
): boolean => {
  if (
    !collection.versions ||
    typeof collection.versions !== "object" ||
    !collection.versions.drafts
  )
    return false;
  if (doc._status === "published") return false;
  return operation === "create" || context[`${DRAFT_SAVE_KEY}:${collection.slug}`] === true;
};

const stampOnChange: CollectionAfterChangeHook = async ({
  collection,
  context,
  doc,
  operation,
  previousDoc,
  req,
}) => {
  if (collection.slug === "comments" && !commentIsPublicChange(doc, previousDoc, context))
    return doc;
  if (changesNothingLive(collection, operation, doc, context)) return doc;
  await stampCacheChange(req);
  return doc;
};

const stampOnDelete: CollectionAfterDeleteHook = async ({ collection, doc, req }) => {
  if (collection.slug === "comments" && doc.status !== "published") return doc;
  await stampCacheChange(req);
  return doc;
};

const rememberGlobalDraftSave: GlobalBeforeOperationHook = ({ args, global, operation, req }) => {
  if (operation === "update")
    req.context[`${DRAFT_SAVE_KEY}:global:${global.slug}`] = args?.draft === true;
  return args;
};

const stampOnGlobalChange: GlobalAfterChangeHook = async ({ doc, global, req }) => {
  // A draft version next to the live global: the site still reads the old main row.
  const drafts = typeof global.versions === "object" && global.versions?.drafts;
  if (
    drafts &&
    doc._status !== "published" &&
    req.context[`${DRAFT_SAVE_KEY}:global:${global.slug}`] === true
  )
    return doc;
  await stampCacheChange(req);
  return doc;
};

/** The hooks themselves, for collections that cannot be wrapped (plugin collections take them through `overrides`). */
export const stampHooks = {
  afterChange: stampOnChange,
  afterDelete: stampOnDelete,
  global: stampOnGlobalChange,
};

/** Stamps every change and delete of a collection that has a public face (`STAMPED_COLLECTIONS`). */
export const withCacheStamp = (collection: CollectionConfig): CollectionConfig =>
  STAMPED_COLLECTIONS.includes(collection.slug)
    ? {
        ...collection,
        hooks: {
          ...collection.hooks,
          beforeOperation: [...(collection.hooks?.beforeOperation ?? []), rememberDraftSave],
          afterChange: [...(collection.hooks?.afterChange ?? []), stampOnChange],
          afterDelete: [...(collection.hooks?.afterDelete ?? []), stampOnDelete],
        },
      }
    : collection;

/** Stamps every change of a global that has a public face (`STAMPED_GLOBALS`; not the stamp itself). */
export const withCacheStampGlobal = (global: GlobalConfig): GlobalConfig =>
  STAMPED_GLOBALS.includes(global.slug)
    ? {
        ...global,
        hooks: {
          ...global.hooks,
          beforeOperation: [...(global.hooks?.beforeOperation ?? []), rememberGlobalDraftSave],
          afterChange: [...(global.hooks?.afterChange ?? []), stampOnGlobalChange],
        },
      }
    : global;
