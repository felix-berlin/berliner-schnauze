import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_changelogs_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__changelogs_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "changelogs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version" varchar,
  	"release_date" timestamp(3) with time zone,
  	"title" varchar,
  	"description" varchar,
  	"content" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"deleted_at" timestamp(3) with time zone,
  	"_status" "enum_changelogs_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_changelogs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_version" varchar,
  	"version_release_date" timestamp(3) with time zone,
  	"version_title" varchar,
  	"version_description" varchar,
  	"version_content" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "enum__changelogs_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "changelogs_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "changelogs_update" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "payload_mcp_tool_write_changelog" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "payload_mcp_tool_read_changelog" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "changelogs_id" integer;
  ALTER TABLE "_changelogs_v" ADD CONSTRAINT "_changelogs_v_parent_id_changelogs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."changelogs"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "changelogs_version_idx" ON "changelogs" USING btree ("version");
  CREATE INDEX "changelogs_updated_at_idx" ON "changelogs" USING btree ("updated_at");
  CREATE INDEX "changelogs_created_at_idx" ON "changelogs" USING btree ("created_at");
  CREATE INDEX "changelogs_deleted_at_idx" ON "changelogs" USING btree ("deleted_at");
  CREATE INDEX "changelogs__status_idx" ON "changelogs" USING btree ("_status");
  CREATE INDEX "_changelogs_v_parent_idx" ON "_changelogs_v" USING btree ("parent_id");
  CREATE INDEX "_changelogs_v_version_version_version_idx" ON "_changelogs_v" USING btree ("version_version");
  CREATE INDEX "_changelogs_v_version_version_updated_at_idx" ON "_changelogs_v" USING btree ("version_updated_at");
  CREATE INDEX "_changelogs_v_version_version_created_at_idx" ON "_changelogs_v" USING btree ("version_created_at");
  CREATE INDEX "_changelogs_v_version_version_deleted_at_idx" ON "_changelogs_v" USING btree ("version_deleted_at");
  CREATE INDEX "_changelogs_v_version_version__status_idx" ON "_changelogs_v" USING btree ("version__status");
  CREATE INDEX "_changelogs_v_created_at_idx" ON "_changelogs_v" USING btree ("created_at");
  CREATE INDEX "_changelogs_v_updated_at_idx" ON "_changelogs_v" USING btree ("updated_at");
  CREATE INDEX "_changelogs_v_latest_idx" ON "_changelogs_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_changelogs_fk" FOREIGN KEY ("changelogs_id") REFERENCES "public"."changelogs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_changelogs_id_idx" ON "payload_locked_documents_rels" USING btree ("changelogs_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "changelogs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_changelogs_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "changelogs" CASCADE;
  DROP TABLE "_changelogs_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_changelogs_fk";
  
  DROP INDEX IF EXISTS "payload_locked_documents_rels_changelogs_id_idx";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "changelogs_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "changelogs_update";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "payload_mcp_tool_write_changelog";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "payload_mcp_tool_read_changelog";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "changelogs_id";
  DROP TYPE "public"."enum_changelogs_status";
  DROP TYPE "public"."enum__changelogs_v_version_status";`)
}
