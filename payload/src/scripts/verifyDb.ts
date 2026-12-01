/**
 * Reads every collection and global through the Local API, so a column the code expects but the migrated
 * schema lacks (or the reverse) fails here, not in production. Read-only, any database.
 * Usage: `pnpm --filter payload-app verify:db` (after `migrate`).
 */
import type { CollectionSlug, GlobalSlug } from "payload";

const [{ getPayload }, { default: config }] = await Promise.all([
  import("payload"),
  import("../payload.config"),
]);
const payload = await getPayload({ config });

// draft: true reads the versions tables too; depth 0 keeps it to the collection's own columns.
const missingVersions: string[] = [];
const counts = await Promise.all(
  payload.config.collections.map(async ({ slug, versions }) => {
    const count = (draft: boolean) =>
      payload.find({
        collection: slug as CollectionSlug,
        depth: 0,
        draft,
        limit: 1,
        overrideAccess: true,
      });
    const found = await count(true);
    // A draft read sees only docs with a latest version row: enabling drafts on existing docs needs a backfill.
    if (versions && typeof versions === "object" && versions.drafts) {
      const stored = (await count(false)).totalDocs;
      if (stored !== found.totalDocs)
        missingVersions.push(`${slug}: ${stored} stored, ${found.totalDocs} with a latest version`);
    }
    return `${slug}=${found.totalDocs}`;
  }),
);
await Promise.all(
  payload.config.globals.map(({ slug }) =>
    payload.findGlobal({ slug: slug as GlobalSlug, depth: 0, overrideAccess: true }),
  ),
);
console.log(`[verify] ${counts.join(" ")}`);
if (missingVersions.length) {
  console.error(`[verify] docs without a latest version: ${missingVersions.join("; ")}`);
  process.exit(1);
}
process.exit(0);
