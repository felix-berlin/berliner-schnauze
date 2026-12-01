/**
 * Reads every collection and global through the Local API, so a column the code expects but the migrated
 * schema lacks (or the reverse) fails here, not in production. Read-only, any database.
 * Usage: `pnpm --filter payload-app verify:db` (after `migrate`).
 */
import type { CollectionSlug, GlobalSlug } from "payload";

import { sql } from "@payloadcms/db-postgres";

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
      // Totals alone cancel out one missing and one duplicate row: look for docs with two latest rows.
      const table = `_${slug.replaceAll("-", "_")}_v`;
      const { rows } = await payload.db.drizzle.execute(
        sql.raw(
          `SELECT count(*)::int AS n FROM (SELECT 1 FROM "${table}" WHERE "latest" GROUP BY "parent_id" HAVING count(*) > 1) d`,
        ),
      );
      if ((rows[0] as { n: number }).n > 0)
        missingVersions.push(
          `${slug}: ${(rows[0] as { n: number }).n} docs with two latest versions`,
        );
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
