import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_suggestions_article" AS ENUM('der', 'die', 'das');
  CREATE TABLE "suggestions_alternative_spellings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "suggestions_additional_meanings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "suggestions_additional_examples" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "suggestions" ADD COLUMN "origin" varchar;
  ALTER TABLE "suggestions" ADD COLUMN "word_type_id" integer;
  ALTER TABLE "suggestions" ADD COLUMN "article" "enum_suggestions_article";
  ALTER TABLE "suggestions" ADD COLUMN "plural" varchar;
  ALTER TABLE "suggestions_rels" ADD COLUMN "themen_id" integer;
  ALTER TABLE "suggestions_alternative_spellings" ADD CONSTRAINT "suggestions_alternative_spellings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."suggestions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "suggestions_additional_meanings" ADD CONSTRAINT "suggestions_additional_meanings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."suggestions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "suggestions_additional_examples" ADD CONSTRAINT "suggestions_additional_examples_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."suggestions"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "suggestions_alternative_spellings_order_idx" ON "suggestions_alternative_spellings" USING btree ("_order");
  CREATE INDEX "suggestions_alternative_spellings_parent_id_idx" ON "suggestions_alternative_spellings" USING btree ("_parent_id");
  CREATE INDEX "suggestions_additional_meanings_order_idx" ON "suggestions_additional_meanings" USING btree ("_order");
  CREATE INDEX "suggestions_additional_meanings_parent_id_idx" ON "suggestions_additional_meanings" USING btree ("_parent_id");
  CREATE INDEX "suggestions_additional_examples_order_idx" ON "suggestions_additional_examples" USING btree ("_order");
  CREATE INDEX "suggestions_additional_examples_parent_id_idx" ON "suggestions_additional_examples" USING btree ("_parent_id");
  ALTER TABLE "suggestions" ADD CONSTRAINT "suggestions_word_type_id_word_types_id_fk" FOREIGN KEY ("word_type_id") REFERENCES "public"."word_types"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "suggestions_rels" ADD CONSTRAINT "suggestions_rels_themen_fk" FOREIGN KEY ("themen_id") REFERENCES "public"."themen"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "suggestions_word_type_idx" ON "suggestions" USING btree ("word_type_id");
  CREATE INDEX "suggestions_rels_themen_id_idx" ON "suggestions_rels" USING btree ("themen_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "suggestions_alternative_spellings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "suggestions_additional_meanings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "suggestions_additional_examples" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "suggestions_alternative_spellings" CASCADE;
  DROP TABLE "suggestions_additional_meanings" CASCADE;
  DROP TABLE "suggestions_additional_examples" CASCADE;
  ALTER TABLE "suggestions" DROP CONSTRAINT "suggestions_word_type_id_word_types_id_fk";
  
  ALTER TABLE "suggestions_rels" DROP CONSTRAINT "suggestions_rels_themen_fk";
  
  DROP INDEX "suggestions_word_type_idx";
  DROP INDEX "suggestions_rels_themen_id_idx";
  ALTER TABLE "suggestions" DROP COLUMN "origin";
  ALTER TABLE "suggestions" DROP COLUMN "word_type_id";
  ALTER TABLE "suggestions" DROP COLUMN "article";
  ALTER TABLE "suggestions" DROP COLUMN "plural";
  ALTER TABLE "suggestions_rels" DROP COLUMN "themen_id";
  DROP TYPE "public"."enum_suggestions_article";`)
}
