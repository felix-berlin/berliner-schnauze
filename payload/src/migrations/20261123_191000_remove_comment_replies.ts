import { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";

// No-op since the word page v23: Jeschichten keep their replies (decision of 2026-12-05). The migration stays so the
// history of databases that already ran it remains valid; it used to delete every comment with a `parent`.
export async function up(_: MigrateUpArgs): Promise<void> {}

export async function down(_: MigrateDownArgs): Promise<void> {}
