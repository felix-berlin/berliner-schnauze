import type { CollectionSlug, PayloadRequest } from "payload";

/**
 * An unfinished schedulePublish job would undo the change later, also one that is due but not picked up yet. The job
 * stores the doc id as given by whoever queued it (number from the Local API, possibly a string from the admin), so
 * both forms match. Without an `id` any such job of the collection counts (guard for bulk updates).
 */
export const hasSchedule = async (
  local: PayloadRequest,
  collection: CollectionSlug,
  id?: number | string,
) => {
  // Only collections with `schedulePublish` can have such a job (today: posts): skip the query for the rest.
  const drafts = local.payload.collections[collection]?.config.versions?.drafts;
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
