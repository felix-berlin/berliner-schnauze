import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "words_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "words_facts_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "_words_v_version_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_words_v_version_facts_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "suggestions_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"url" varchar
  );
  
  ALTER TABLE "words_sources" ADD CONSTRAINT "words_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."words"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "words_facts_sources" ADD CONSTRAINT "words_facts_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."words_facts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_words_v_version_sources" ADD CONSTRAINT "_words_v_version_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_words_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_words_v_version_facts_sources" ADD CONSTRAINT "_words_v_version_facts_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_words_v_version_facts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "suggestions_sources" ADD CONSTRAINT "suggestions_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."suggestions"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "words_sources_order_idx" ON "words_sources" USING btree ("_order");
  CREATE INDEX "words_sources_parent_id_idx" ON "words_sources" USING btree ("_parent_id");
  CREATE INDEX "words_facts_sources_order_idx" ON "words_facts_sources" USING btree ("_order");
  CREATE INDEX "words_facts_sources_parent_id_idx" ON "words_facts_sources" USING btree ("_parent_id");
  CREATE INDEX "_words_v_version_sources_order_idx" ON "_words_v_version_sources" USING btree ("_order");
  CREATE INDEX "_words_v_version_sources_parent_id_idx" ON "_words_v_version_sources" USING btree ("_parent_id");
  CREATE INDEX "_words_v_version_facts_sources_order_idx" ON "_words_v_version_facts_sources" USING btree ("_order");
  CREATE INDEX "_words_v_version_facts_sources_parent_id_idx" ON "_words_v_version_facts_sources" USING btree ("_parent_id");
  CREATE INDEX "suggestions_sources_order_idx" ON "suggestions_sources" USING btree ("_order");
  CREATE INDEX "suggestions_sources_parent_id_idx" ON "suggestions_sources" USING btree ("_parent_id");

  -- Expand: copy the single \`source\` of every fact into its new \`sources\` row (published and version rows). The old
  -- column stays until a later release drops it, because the old web still reads it during a rolling release.
  INSERT INTO "words_facts_sources" ("_order", "_parent_id", "id", "text")
    SELECT 1, "id", gen_random_uuid()::text, "source" FROM "words_facts" WHERE nullif(trim("source"), '') IS NOT NULL;
  INSERT INTO "_words_v_version_facts_sources" ("_order", "_parent_id", "text", "_uuid")
    SELECT 1, "id", "source", gen_random_uuid()::text FROM "_words_v_version_facts" WHERE nullif(trim("source"), '') IS NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "words_sources" CASCADE;
  DROP TABLE "words_facts_sources" CASCADE;
  DROP TABLE "_words_v_version_sources" CASCADE;
  DROP TABLE "_words_v_version_facts_sources" CASCADE;
  DROP TABLE "suggestions_sources" CASCADE;`)
}
