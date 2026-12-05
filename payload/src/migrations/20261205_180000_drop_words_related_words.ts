import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Contract of `20261205_170000_related_words_to_related`: ship it in a LATER release, once no running `web` reads
// `relatedWords`. The copy into `related` is already done; the old links (rows with that path) go with the column.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DELETE FROM "words_rels" WHERE "path" = 'relatedWords';
  DELETE FROM "_words_v_rels" WHERE "path" = 'version.relatedWords';
  ALTER TABLE "words_rels" DROP CONSTRAINT "words_rels_words_fk";
  
  ALTER TABLE "_words_v_rels" DROP CONSTRAINT "_words_v_rels_words_fk";
  
  DROP INDEX "words_rels_words_id_idx";
  DROP INDEX "_words_v_rels_words_id_idx";
  ALTER TABLE "words_rels" DROP COLUMN "words_id";
  ALTER TABLE "_words_v_rels" DROP COLUMN "words_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "words_rels" ADD COLUMN "words_id" integer;
  ALTER TABLE "_words_v_rels" ADD COLUMN "words_id" integer;
  ALTER TABLE "words_rels" ADD CONSTRAINT "words_rels_words_fk" FOREIGN KEY ("words_id") REFERENCES "public"."words"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_words_v_rels" ADD CONSTRAINT "_words_v_rels_words_fk" FOREIGN KEY ("words_id") REFERENCES "public"."words"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "words_rels_words_id_idx" ON "words_rels" USING btree ("words_id");
  CREATE INDEX "_words_v_rels_words_id_idx" ON "_words_v_rels" USING btree ("words_id");`)
}
