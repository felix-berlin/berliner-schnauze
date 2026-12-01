import type { PayloadRequest } from "payload";

import { APIError, createLocalReq, NotFound } from "payload";
import { z } from "zod";

import { liveHref } from "./liveLink";

/** Collections the publish tools work on: every one with drafts. */
export const MCP_DOC_COLLECTIONS = ["words", "posts", "themen", "word-types", "pages"] as const;
/** Globals with drafts (`withDrafts` in `hooks/mcpDraftOnly.ts`) that `publishGlobal` may publish. */
export const MCP_GLOBALS = [
  "home",
  "word-page",
  "anki",
  "company",
  "navigation",
  "affiliate",
] as const;
type DocCollection = (typeof MCP_DOC_COLLECTIONS)[number];

/** `status` is the state the doc is in after the call, so a `null` url is never the only signal. */
export type DocResult =
  | { id: number; ok: true; status: string; url: string | null }
  | { id: number; ok: false; error: string };

/** Tool parameters shared by every batch tool. */
export const docTarget = {
  collection: z.enum(MCP_DOC_COLLECTIONS),
  ids: z.array(z.number().int().positive()).min(1).max(100),
};

/** `findByID` throws NotFound for a missing doc; any other failure (db down, forbidden, bug) must not read as "missing". */
const orNull = (error: unknown) => {
  if (error instanceof NotFound) return null;
  throw error;
};

/** After this many system failures in a row (not a refusal about one doc) the rest of the batch is not attempted. */
const MAX_SYSTEM_FAILURES = 3;

/**
 * Runs `fn` for each id with its own local request: the MCP-only guards (`mcpDraftOnly`, `mcpUpdateDraftOnly`,
 * `notOverMcp`, `mcpKeepCredits`) must not apply, or a publish would save the credit-stripped MCP view of the draft.
 * Each doc commits on its own, so one failing id leaves the others done. Ids are de-duplicated.
 */
export const forEachDoc = async (
  req: PayloadRequest,
  op: string,
  ids: number[],
  fn: (local: PayloadRequest, id: number) => Promise<DocResult>,
): Promise<DocResult[]> => {
  if (!req.user) throw new APIError("Nicht angemeldet.", 401);
  const results: DocResult[] = [];
  let systemFailures = 0;
  // One doc after another: publishes run slug, redirect and IndexNow hooks that must not race each other.
  for (const id of new Set(ids)) {
    if (systemFailures >= MAX_SYSTEM_FAILURES) {
      results.push({ id, ok: false, error: "abgebrochen nach wiederholten Systemfehlern" });
      continue;
    }
    // oxlint-disable-next-line no-await-in-loop -- sequential on purpose, see above
    const local = await createLocalReq({ user: req.user }, req.payload);
    try {
      // oxlint-disable-next-line no-await-in-loop -- sequential on purpose, see above
      results.push(await fn(local, id));
      systemFailures = 0;
    } catch (error) {
      // Validation and access errors are about this doc and safe to show; anything else stays in the cms log.
      const refusal = error instanceof APIError && error.status < 500;
      if (!refusal) {
        systemFailures += 1;
        req.payload.logger.error({ err: error, msg: `[mcp] ${op} id=${id} failed` });
      }
      results.push({
        id,
        ok: false,
        error: refusal ? error.message : "interner Fehler (siehe CMS-Log)",
      });
    }
  }
  return results;
};

const errMsg = (error: unknown) => (error instanceof Error ? error.message : String(error));

const NOT_FOUND = "nicht gefunden oder im Papierkorb";
const SCHEDULED = "geplante (Un-)Veröffentlichung vorhanden: erst im Admin entfernen";

/**
 * An unfinished schedulePublish job would undo the change later, also one that is due but not picked up yet. The job
 * stores the doc id as given by whoever queued it (number from the Local API, possibly a string from the admin), so
 * both forms match. Without an `id` any such job of the collection counts (guard for bulk updates).
 */
export const hasSchedule = async (
  local: PayloadRequest,
  collection: DocCollection,
  id?: number | string,
) => {
  // Only collections with `schedulePublish` can have such a job (today: posts): skip the query for the rest.
  const drafts = local.payload.collections[collection].config.versions?.drafts;
  if (typeof drafts !== "object" || !drafts.schedulePublish) return false;
  return (
    (
      await local.payload.count({
        collection: "payload-jobs",
        where: {
          and: [
            { taskSlug: { equals: "schedulePublish" } },
            { completedAt: { exists: false } },
            { hasError: { not_equals: true } },
            ...(id === undefined
              ? []
              : [
                  {
                    or: [
                      { "input.doc.value": { equals: id } },
                      { "input.doc.value": { equals: String(id) } },
                    ],
                  },
                ]),
            { "input.doc.relationTo": { equals: collection } },
          ],
        },
        req: local,
      })
    ).totalDocs > 0
  );
};

/** Publishes the stored latest draft of each doc as is (no data from the model). */
export const publishDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, "publishDocs", ids, async (local, id) => {
    const { payload } = local;
    const latest = await payload
      .findByID({ collection, id, draft: true, overrideAccess: false, req: local })
      .catch(orNull);
    if (!latest) return { id, ok: false, error: NOT_FOUND };
    if (await hasSchedule(local, collection, id)) return { id, ok: false, error: SCHEDULED };
    const doc = await payload.update({
      collection,
      id,
      data: { ...latest, _status: "published" } as never,
      draft: false,
      overrideAccess: false,
      req: local,
    });
    return { id, ok: true, status: "published", url: liveHref(collection, doc) };
  });

/** Takes each published doc off the site (back to draft); a doc that is not live is reported, not touched. */
export const unpublishDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, "unpublishDocs", ids, async (local, id) => {
    const { payload } = local;
    const live = await payload
      .findByID({ collection, id, draft: false, overrideAccess: false, req: local })
      .catch(orNull);
    if (!live) return { id, ok: false, error: NOT_FOUND };
    if (live._status !== "published") return { id, ok: false, error: "nicht veröffentlicht" };
    if (await hasSchedule(local, collection, id)) return { id, ok: false, error: SCHEDULED };
    await payload.update({
      collection,
      id,
      // Only the status: Payload builds the doc from the latest version, so a pending draft's content stays (nothing is lost).
      data: { _status: "draft" } as never,
      draft: false,
      overrideAccess: false,
      req: local,
    });
    return { id, ok: true, status: "draft", url: null };
  });

/** Soft delete: the doc leaves the site and the admin lists but stays restorable (no permanent delete over MCP). */
export const trashDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, "trashDocs", ids, async (local, id) => {
    const { payload } = local;
    const doc = await payload
      .findByID({ collection, id, draft: false, overrideAccess: false, req: local })
      .catch(orNull);
    if (!doc) return { id, ok: false, error: NOT_FOUND };
    // Without the stored doc as data, Payload merges onto the newest draft and a live doc would come back as that draft.
    await payload.update({
      collection,
      id,
      data: { ...doc, deletedAt: new Date().toISOString() } as never,
      draft: false,
      overrideAccess: false,
      req: local,
    });
    return { id, ok: true, status: "trashed", url: null };
  });

/** Brings trashed docs back with the status they had. */
export const restoreDocs = (req: PayloadRequest, collection: DocCollection, ids: number[]) =>
  forEachDoc(req, "restoreDocs", ids, async (local, id) => {
    const { payload } = local;
    const doc = await payload
      .findByID({ collection, id, draft: false, overrideAccess: false, req: local, trash: true })
      .catch(orNull);
    if (!doc) return { id, ok: false, error: "nicht gefunden" };
    if (!doc.deletedAt) return { id, ok: false, error: "nicht im Papierkorb" };
    const restored = await payload.update({
      collection,
      id,
      data: { deletedAt: null } as never,
      overrideAccess: false,
      req: local,
      trash: true,
    });
    if (restored.deletedAt) return { id, ok: false, error: "Wiederherstellen hat nicht gegriffen" };
    return {
      id,
      ok: true,
      status: String(restored._status ?? "restored"),
      url: liveHref(collection, restored),
    };
  });

type Batch = (
  req: PayloadRequest,
  collection: DocCollection,
  ids: number[],
) => Promise<DocResult[]>;

const tool = (name: string, description: string, run: Batch) => ({
  name,
  description,
  parameters: docTarget,
  handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
    const { collection, ids } = z.object(docTarget).parse(args);
    const results = await run(req, collection, ids);
    const failed = results.filter((r) => !r.ok).map((r) => r.id);
    // The audit line (mcpGuards) only knows the request; who did what to which docs is logged here.
    req.payload.logger.info(
      `[mcp] ${name} ${collection} user=${String(req.user?.id)} ok=[${results
        .filter((r) => r.ok)
        .map((r) => r.id)
        .join(",")}] failed=[${failed.join(",")}]`,
    );
    const text = JSON.stringify({
      ok: results.length - failed.length,
      failed: failed.length,
      results,
    });
    return {
      content: [{ type: "text" as const, text }],
      ...(failed.length === results.length && { isError: true }),
    };
  },
});

/** Publishes the stored latest draft of a global as is; without a pending draft nothing is written and `note` says so. */
export const publishGlobal = async (
  req: PayloadRequest,
  slug: (typeof MCP_GLOBALS)[number],
): Promise<
  { global: string; ok: true; note?: string } | { global: string; ok: false; error: string }
> => {
  // Own local request for the same reason as in `forEachDoc`: the MCP-only guards refuse any publish.
  const local = await createLocalReq({ user: req.user ?? undefined }, req.payload);
  try {
    const latest = await local.payload.findGlobal({
      slug,
      draft: true,
      overrideAccess: false,
      req: local,
    });
    if (latest._status === "published")
      return { global: slug, ok: true, note: "kein Entwurf ausstehend, nichts veröffentlicht" };
    await local.payload.updateGlobal({
      slug,
      data: { ...latest, _status: "published" } as never,
      draft: false,
      overrideAccess: false,
      req: local,
    });
    return { global: slug, ok: true };
  } catch (error) {
    req.payload.logger.error({ err: error, slug }, "[mcp] publishGlobal failed");
    return {
      global: slug,
      ok: false,
      error: errMsg(error),
    };
  }
};

const globalTarget = { global: z.enum(MCP_GLOBALS) };

/** Custom MCP tools for `mcp.tools`; each one is a checkbox per key (default off, see `mcp.ts`). */
export const mcpDocTools = [
  tool(
    "publishDocs",
    "Veröffentlicht den gespeicherten neuesten Entwurf jedes Dokuments unverändert (words, posts, themen, word-types, pages; bis 100 ids). Nur nach ausdrücklicher Freigabe genau dieser Dokumente durch den Owner.",
    publishDocs,
  ),
  tool(
    "unpublishDocs",
    "Nimmt veröffentlichte Dokumente von der Seite (zurück in den Entwurf; words, posts, themen, word-types, pages; bis 100 ids). Nur nach ausdrücklicher Freigabe durch den Owner.",
    unpublishDocs,
  ),
  tool(
    "trashDocs",
    "Verschiebt Dokumente in den Papierkorb (words, posts, themen, word-types, pages; bis 100 ids; wiederherstellbar mit restoreDocs, kein endgültiges Löschen). Nur nach ausdrücklicher Freigabe durch den Owner.",
    trashDocs,
  ),
  tool(
    "restoreDocs",
    "Holt Dokumente aus dem Papierkorb zurück, mit ihrem alten Status (words, posts, themen, word-types, pages; bis 100 ids). Nur nach ausdrücklicher Freigabe durch den Owner.",
    restoreDocs,
  ),
  {
    name: "publishGlobal",
    description:
      "Veröffentlicht den gespeicherten neuesten Entwurf eines Globals unverändert (Startseite, Wortseite, Anki, Plattformen, Navigation, Buchempfehlungen). Nur nach ausdrücklicher Freigabe durch den Owner.",
    parameters: globalTarget,
    handler: async (args: Record<string, unknown>, req: PayloadRequest) => {
      const { global } = z.object(globalTarget).parse(args);
      const result = await publishGlobal(req, global);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result) }],
        ...(!result.ok && { isError: true }),
      };
    },
  },
];
