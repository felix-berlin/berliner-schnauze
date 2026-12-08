import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_words_alternative_words_kind" AS ENUM('spelling', 'short', 'family');
  CREATE TYPE "public"."enum__words_v_version_alternative_words_kind" AS ENUM('spelling', 'short', 'family');
  ALTER TABLE "words_alternative_words" ADD COLUMN "kind" "enum_words_alternative_words_kind";
  ALTER TABLE "_words_v_version_alternative_words" ADD COLUMN "kind" "enum__words_v_version_alternative_words_kind";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "words_alternative_words" DROP COLUMN IF EXISTS "kind";
  ALTER TABLE "_words_v_version_alternative_words" DROP COLUMN IF EXISTS "kind";
  DROP TYPE IF EXISTS "public"."enum_words_alternative_words_kind";
  DROP TYPE IF EXISTS "public"."enum__words_v_version_alternative_words_kind";`)
}
