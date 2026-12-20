import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "themen" ADD COLUMN "h1" varchar;
  ALTER TABLE "_themen_v" ADD COLUMN "version_h1" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "themen" DROP COLUMN "h1";
  ALTER TABLE "_themen_v" DROP COLUMN "version_h1";`)
}
