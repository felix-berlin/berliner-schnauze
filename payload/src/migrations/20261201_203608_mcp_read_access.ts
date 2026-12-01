import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "posts_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "themen_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "word_types_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "pages_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "redirects_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "comments_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "reports_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "reports_update" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "bon_games_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "home_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "word_page_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "anki_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "company_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "navigation_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "affiliate_find" boolean DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "posts_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "themen_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "word_types_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "pages_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "redirects_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "comments_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "reports_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "reports_update";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "bon_games_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "home_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "word_page_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "anki_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "company_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "navigation_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "affiliate_find";`)
}
