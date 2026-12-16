import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "changelogs" ADD COLUMN "hero_image_id" integer;
  ALTER TABLE "_changelogs_v" ADD COLUMN "version_hero_image_id" integer;
  ALTER TABLE "changelogs" ADD CONSTRAINT "changelogs_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_changelogs_v" ADD CONSTRAINT "_changelogs_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "changelogs_hero_image_idx" ON "changelogs" USING btree ("hero_image_id");
  CREATE INDEX "_changelogs_v_version_version_hero_image_idx" ON "_changelogs_v" USING btree ("version_hero_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "changelogs" DROP CONSTRAINT "changelogs_hero_image_id_media_id_fk";
  
  ALTER TABLE "_changelogs_v" DROP CONSTRAINT "_changelogs_v_version_hero_image_id_media_id_fk";
  
  DROP INDEX "changelogs_hero_image_idx";
  DROP INDEX "_changelogs_v_version_version_hero_image_idx";
  ALTER TABLE "changelogs" DROP COLUMN "hero_image_id";
  ALTER TABLE "_changelogs_v" DROP COLUMN "version_hero_image_id";`)
}
