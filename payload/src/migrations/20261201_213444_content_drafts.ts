import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_word_types_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__word_types_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_themen_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__themen_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "_word_types_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_slug" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "enum__word_types_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_themen_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_description" varchar,
  	"version_typischer_satz" varchar,
  	"version_slug" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_canonical" varchar,
  	"version_meta_noindex" boolean,
  	"version_meta_nofollow" boolean,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "enum__themen_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "word_types" ALTER COLUMN "name" DROP NOT NULL;
  ALTER TABLE "themen" ALTER COLUMN "name" DROP NOT NULL;
  ALTER TABLE "pages" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "_pages_v" ALTER COLUMN "version_title" DROP NOT NULL;
  ALTER TABLE "word_types" ADD COLUMN "_status" "enum_word_types_status" DEFAULT 'draft';
  ALTER TABLE "themen" ADD COLUMN "_status" "enum_themen_status" DEFAULT 'draft';
  ALTER TABLE "pages" ADD COLUMN "_status" "enum_pages_status" DEFAULT 'draft';
  ALTER TABLE "_pages_v" ADD COLUMN "version__status" "enum__pages_v_version_status" DEFAULT 'draft';
  ALTER TABLE "_pages_v" ADD COLUMN "latest" boolean;
  ALTER TABLE "_word_types_v" ADD CONSTRAINT "_word_types_v_parent_id_word_types_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."word_types"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_themen_v" ADD CONSTRAINT "_themen_v_parent_id_themen_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."themen"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_themen_v" ADD CONSTRAINT "_themen_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "_word_types_v_parent_idx" ON "_word_types_v" USING btree ("parent_id");
  CREATE INDEX "_word_types_v_version_version_slug_idx" ON "_word_types_v" USING btree ("version_slug");
  CREATE INDEX "_word_types_v_version_version_updated_at_idx" ON "_word_types_v" USING btree ("version_updated_at");
  CREATE INDEX "_word_types_v_version_version_created_at_idx" ON "_word_types_v" USING btree ("version_created_at");
  CREATE INDEX "_word_types_v_version_version_deleted_at_idx" ON "_word_types_v" USING btree ("version_deleted_at");
  CREATE INDEX "_word_types_v_version_version__status_idx" ON "_word_types_v" USING btree ("version__status");
  CREATE INDEX "_word_types_v_created_at_idx" ON "_word_types_v" USING btree ("created_at");
  CREATE INDEX "_word_types_v_updated_at_idx" ON "_word_types_v" USING btree ("updated_at");
  CREATE INDEX "_word_types_v_latest_idx" ON "_word_types_v" USING btree ("latest");
  CREATE INDEX "_themen_v_parent_idx" ON "_themen_v" USING btree ("parent_id");
  CREATE INDEX "_themen_v_version_version_slug_idx" ON "_themen_v" USING btree ("version_slug");
  CREATE INDEX "_themen_v_version_meta_version_meta_image_idx" ON "_themen_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_themen_v_version_version_updated_at_idx" ON "_themen_v" USING btree ("version_updated_at");
  CREATE INDEX "_themen_v_version_version_created_at_idx" ON "_themen_v" USING btree ("version_created_at");
  CREATE INDEX "_themen_v_version_version_deleted_at_idx" ON "_themen_v" USING btree ("version_deleted_at");
  CREATE INDEX "_themen_v_version_version__status_idx" ON "_themen_v" USING btree ("version__status");
  CREATE INDEX "_themen_v_created_at_idx" ON "_themen_v" USING btree ("created_at");
  CREATE INDEX "_themen_v_updated_at_idx" ON "_themen_v" USING btree ("updated_at");
  CREATE INDEX "_themen_v_latest_idx" ON "_themen_v" USING btree ("latest");
  CREATE INDEX "word_types__status_idx" ON "word_types" USING btree ("_status");
  CREATE INDEX "themen__status_idx" ON "themen" USING btree ("_status");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");`)
  // Existing content was live before drafts existed: without this it would default to draft and leave the site.
  await db.execute(sql`
   UPDATE "themen" SET "_status" = 'published';
  UPDATE "word_types" SET "_status" = 'published';
  UPDATE "pages" SET "_status" = 'published';
  UPDATE "_pages_v" SET "version__status" = 'published';
  -- Admin lists and draft reads (find with draft: true) read only the latest version rows; existing docs have none.
  INSERT INTO "_themen_v" ("parent_id", "version_name", "version_description", "version_typischer_satz", "version_slug",
    "version_meta_title", "version_meta_description", "version_meta_image_id", "version_meta_canonical",
    "version_meta_noindex", "version_meta_nofollow", "version_updated_at", "version_created_at", "version_deleted_at",
    "version__status", "created_at", "updated_at", "latest")
  SELECT "id", "name", "description", "typischer_satz", "slug", "meta_title", "meta_description", "meta_image_id",
    "meta_canonical", "meta_noindex", "meta_nofollow", "updated_at", "created_at", "deleted_at", 'published',
    now(), now(), true
  FROM "themen";
  INSERT INTO "_word_types_v" ("parent_id", "version_name", "version_slug", "version_updated_at", "version_created_at",
    "version_deleted_at", "version__status", "created_at", "updated_at", "latest")
  SELECT "id", "name", "slug", "updated_at", "created_at", "deleted_at", 'published', now(), now(), true
  FROM "word_types";
  -- Pages: a fresh snapshot of the stored row becomes the latest version (older history rows stay as history), so a later
  -- draft view or publish can never resurrect an older version over a raw-SQL change to "pages".
  INSERT INTO "_pages_v" ("parent_id", "version_title", "version_content", "version_slug", "version_meta_title",
    "version_meta_description", "version_meta_image_id", "version_meta_canonical", "version_meta_noindex",
    "version_meta_nofollow", "version_updated_at", "version_created_at", "version_deleted_at", "version__status",
    "created_at", "updated_at", "latest")
  SELECT p."id", p."title", p."content", p."slug", p."meta_title", p."meta_description", p."meta_image_id",
    p."meta_canonical", p."meta_noindex", p."meta_nofollow", p."updated_at", p."created_at", p."deleted_at",
    'published', now(), now(), true
  FROM "pages" p;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "_word_types_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_themen_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "_word_types_v" CASCADE;
  DROP TABLE "_themen_v" CASCADE;
  DROP INDEX "word_types__status_idx";
  DROP INDEX "themen__status_idx";
  DROP INDEX "pages__status_idx";
  DROP INDEX "_pages_v_version_version__status_idx";
  DROP INDEX "_pages_v_latest_idx";
  -- Drafts skip validation: a draft-only doc without a name or title would block the NOT NULL below.
  UPDATE "word_types" SET "name" = '' WHERE "name" IS NULL;
  UPDATE "themen" SET "name" = '' WHERE "name" IS NULL;
  UPDATE "pages" SET "title" = '' WHERE "title" IS NULL;
  UPDATE "_pages_v" SET "version_title" = '' WHERE "version_title" IS NULL;
  ALTER TABLE "word_types" ALTER COLUMN "name" SET NOT NULL;
  ALTER TABLE "themen" ALTER COLUMN "name" SET NOT NULL;
  ALTER TABLE "pages" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "_pages_v" ALTER COLUMN "version_title" SET NOT NULL;
  ALTER TABLE "word_types" DROP COLUMN "_status";
  ALTER TABLE "themen" DROP COLUMN "_status";
  ALTER TABLE "pages" DROP COLUMN "_status";
  ALTER TABLE "_pages_v" DROP COLUMN "version__status";
  ALTER TABLE "_pages_v" DROP COLUMN "latest";
  DROP TYPE "public"."enum_word_types_status";
  DROP TYPE "public"."enum__word_types_v_version_status";
  DROP TYPE "public"."enum_themen_status";
  DROP TYPE "public"."enum__themen_v_version_status";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_version_status";`)
}
