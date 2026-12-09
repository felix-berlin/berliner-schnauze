import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

// Two retired theme pages still get requests (Bing lists both as dead links): their words moved into other themes
// (docs/superpowers/plans/2026-07-01-word-categorization.md, "Integriert"). A redirect row follows the target's
// slug, so a later rename keeps working. A row the editors already made for the same path is left alone.
const REDIRECTS: [from: string, targetSlug: string][] = [
  ["/themen/arbeit-geld", "geld"],
  ["/themen/kleidung-aussehen", "charakter-eigenschaften"],
];

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const [from, slug] of REDIRECTS) {
    await db.execute(sql`
      WITH target AS (SELECT "id" FROM "themen" WHERE "slug" = ${slug} LIMIT 1),
      made AS (
        INSERT INTO "redirects" ("from", "to_type", "type")
        SELECT ${from}, 'reference', '301' FROM target
        ON CONFLICT ("from") DO NOTHING
        RETURNING "id"
      )
      INSERT INTO "redirects_rels" ("parent_id", "path", "themen_id")
      SELECT made."id", 'to.reference', target."id" FROM made, target
    `);
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const [from] of REDIRECTS)
    await db.execute(sql`DELETE FROM "redirects" WHERE "from" = ${from}`);
}
