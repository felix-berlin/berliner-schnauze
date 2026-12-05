import { MigrateDownArgs, MigrateUpArgs, sql } from "@payloadcms/db-postgres";

// Data only (expand step): copies the old plain list `relatedWords` into the typed "Verwandte Wörter" (`related`,
// relation "verwandt") of the same word and of every version, so a later publish of a draft cannot lose them. A word
// pointing to itself and a word already in `related` are skipped, new rows go after the existing ones. The field
// `relatedWords` itself stays until a later contract release (`drop_words_related_words`), the old `web` reads it.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  INSERT INTO "words_related" ("_order", "_parent_id", "id", "word_id", "relation")
    SELECT coalesce((SELECT max(r."_order") FROM "words_related" r WHERE r."_parent_id" = s."parent_id"), 0) + s."rn",
           s."parent_id", substr(md5(random()::text || clock_timestamp()::text || s."parent_id" || '-' || s."words_id"), 1, 24),
           s."words_id", 'verwandt'
    FROM (
      SELECT x."parent_id", x."words_id", row_number() OVER (PARTITION BY x."parent_id" ORDER BY x."first_order") AS "rn"
      FROM (
        SELECT "parent_id", "words_id", min("order") AS "first_order" FROM "words_rels"
          WHERE "path" = 'relatedWords' AND "words_id" IS NOT NULL AND "words_id" <> "parent_id"
          GROUP BY "parent_id", "words_id"
      ) x
      WHERE NOT EXISTS (
        SELECT 1 FROM "words_related" r WHERE r."_parent_id" = x."parent_id" AND r."word_id" = x."words_id"
      )
    ) s;

  INSERT INTO "_words_v_version_related" ("_order", "_parent_id", "word_id", "relation", "_uuid")
    SELECT coalesce((SELECT max(r."_order") FROM "_words_v_version_related" r WHERE r."_parent_id" = s."parent_id"), 0) + s."rn",
           s."parent_id", s."words_id", 'verwandt', substr(md5(random()::text || clock_timestamp()::text || s."parent_id" || '-' || s."words_id"), 1, 24)
    FROM (
      SELECT x."parent_id", x."words_id", row_number() OVER (PARTITION BY x."parent_id" ORDER BY x."first_order") AS "rn"
      FROM (
        SELECT "parent_id", "words_id", min("order") AS "first_order" FROM "_words_v_rels"
          WHERE "path" = 'version.relatedWords' AND "words_id" IS NOT NULL
          GROUP BY "parent_id", "words_id"
      ) x
      JOIN "_words_v" v ON v."id" = x."parent_id" AND v."parent_id" <> x."words_id"
      WHERE NOT EXISTS (
        SELECT 1 FROM "_words_v_version_related" r WHERE r."_parent_id" = x."parent_id" AND r."word_id" = x."words_id"
      )
    ) s;`);
}

// Nothing to undo: the copies are valid data and `relatedWords` is untouched, so a rolled-back deploy loses nothing.
export async function down(_: MigrateDownArgs): Promise<void> {}
