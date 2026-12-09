import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "words_facts" DROP COLUMN "source";
  ALTER TABLE "_words_v_version_facts" DROP COLUMN "source";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "words_facts" ADD COLUMN "source" varchar;
  ALTER TABLE "_words_v_version_facts" ADD COLUMN "source" varchar;`)
}
