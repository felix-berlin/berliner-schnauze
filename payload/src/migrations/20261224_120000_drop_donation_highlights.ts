import { type MigrateDownArgs, type MigrateUpArgs, sql } from "@payloadcms/db-postgres";

// `company.donationHighlights` is unused since /unterstuetzen (7.1.0). Only its rows go: the table also holds the chains
// of the wallets, so an old `web` still running during the release finds it.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`DELETE FROM "company_texts" WHERE "path" = 'donationHighlights'`);
  await db.execute(sql`DELETE FROM "_company_v_texts" WHERE "path" = 'version.donationHighlights'`);
}

// Nothing to restore: the schema is unchanged and nothing reads the texts (kept as DONATION_HIGHLIGHTS in seed/siteContent.ts).
export async function down(_args: MigrateDownArgs): Promise<void> {}
