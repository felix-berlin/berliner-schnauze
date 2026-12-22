import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "anki_audiences" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"who" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "_anki_v_version_audiences" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"who" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "anki" ADD COLUMN "seo_title" varchar DEFAULT 'Berlinerisch lernen mit Anki-Karteikarten | Berliner Schnauze';
  ALTER TABLE "anki" ADD COLUMN "seo_description" varchar DEFAULT 'Berliner Dialekt lernen mit Anki: Lite mit {liteWords} Wörtern kostenlos laden oder alle {totalWords} Wörter für einmalig {price}. Mit Übersetzung und Beispielen.';
  ALTER TABLE "anki" ADD COLUMN "seo_description_no_price" varchar DEFAULT 'Berliner Dialekt lernen mit Anki: Lite mit {liteWords} Wörtern kostenlos laden oder alle {totalWords} Wörter kaufen. Mit Übersetzung und Beispielen.';
  ALTER TABLE "anki" ADD COLUMN "title" varchar DEFAULT 'Berlinerisch lernen, Karte für Karte';
  ALTER TABLE "anki" ADD COLUMN "intro" varchar DEFAULT 'Berliner Dialekt als Karteikarten für [Anki], mit Übersetzung und oft mit Beispielsatz. Jeden Tag ’n paar Minuten, und bald quatschst du wie ’n Ur-Berliner.';
  ALTER TABLE "anki" ADD COLUMN "hero_note" varchar DEFAULT 'Die Lite hat {liteWords} Wörter, die Full alle {totalWords} für einmalig {price}.';
  ALTER TABLE "anki" ADD COLUMN "hero_note_no_price" varchar DEFAULT 'Die Lite hat {liteWords} Wörter, die Full alle {totalWords}.';
  ALTER TABLE "anki" ADD COLUMN "plans_heading" varchar DEFAULT 'Erst mal reinschnuppern oder gleich dit volle Programm?';
  ALTER TABLE "anki" ADD COLUMN "lite_note" varchar DEFAULT 'ohne Anmeldung';
  ALTER TABLE "anki" ADD COLUMN "full_note" varchar DEFAULT 'einmal zahlen, kein Abo';
  ALTER TABLE "anki" ADD COLUMN "full_fineprint" varchar DEFAULT 'Du zahlst sicher über Polar und lädst das Deck danach dort herunter.';
  ALTER TABLE "anki" ADD COLUMN "upgrade_lead" varchar DEFAULT 'Die Lite steckt in der Full schon drin.';
  ALTER TABLE "anki" ADD COLUMN "upgrade_text" varchar DEFAULT 'Du kannst also klein anfangen. Importierst du später die Full, behält Anki deinen Lernstand und ergänzt die {missingWords} Wörter, die noch fehlen.';
  ALTER TABLE "anki" ADD COLUMN "support_note" varchar DEFAULT 'Dein Kauf hilft, den Server und neue Wörter zu bezahlen. Was das Projekt kostet, steht auf der [Unterstützen-Seite].';
  ALTER TABLE "anki" ADD COLUMN "dialect_heading" varchar DEFAULT 'Berliner Dialekt lernen, ooch inner U-Bahn';
  ALTER TABLE "anki" ADD COLUMN "dialect_text" varchar DEFAULT 'Vorne steht das Berliner Wort, hinten die Bedeutung auf Hochdeutsch. Wo es passt, stehen auch der Artikel, bis zu zwei Beispielsätze und andere Wörter für dieselbe Sache dabei.';
  ALTER TABLE "anki" ADD COLUMN "source_text" varchar DEFAULT 'Die Karten kommen aus dem [Berliner Wörterbuch]. Jede hat einen Link zur Wortseite, dort findest du oft mehr zu Herkunft und Aussprache.';
  ALTER TABLE "anki" ADD COLUMN "audience_heading" varchar DEFAULT 'Für wen ist das was?';
  ALTER TABLE "anki" ADD COLUMN "browse_text" varchar DEFAULT 'Erst mal nur stöbern? Dann schau in die [Themen] oder spiel eine Runde [Berliner oder nich?]';
  ALTER TABLE "anki" ADD COLUMN "image_id" integer;
  ALTER TABLE "anki" ADD COLUMN "image_caption" varchar DEFAULT 'Früher Kasten, heute App.';
  ALTER TABLE "anki" ADD COLUMN "image_alt" varchar DEFAULT 'Gezeichneter Karteikasten auf einer Bahnbank, eine orange Karte schaut heraus, daneben eine Stulle und eine Thermoskanne';
  ALTER TABLE "anki" ADD COLUMN "anki_heading" varchar DEFAULT 'Wat is’n eigentlich Anki?';
  ALTER TABLE "anki" ADD COLUMN "anki_text" varchar DEFAULT 'Anki ist eine Karteikarten-App. Sie merkt sich, was du schon kannst, und zeigt dir jede Karte kurz bevor du sie vergessen würdest.';
  ALTER TABLE "anki" ADD COLUMN "repetition_text" varchar DEFAULT 'Was sitzt, siehst du immer seltener. Was nicht sitzt, kommt bald wieder. Das Prinzip heißt verteilte Wiederholung, auf Englisch Spaced Repetition.';
  ALTER TABLE "anki" ADD COLUMN "pace_text" varchar DEFAULT 'Zehn neue Wörter am Tag sind ein guter Anfang. Damit hast du die Lite nach rund zwei Monaten einmal durch.';
  ALTER TABLE "anki" ADD COLUMN "start_heading" varchar DEFAULT 'So legste los';
  ALTER TABLE "anki" ADD COLUMN "get_anki_title" varchar DEFAULT 'Anki holen';
  ALTER TABLE "anki" ADD COLUMN "load_deck_title" varchar DEFAULT 'Deck laden';
  ALTER TABLE "anki" ADD COLUMN "load_deck_text" varchar DEFAULT 'Am besten zuerst die Lite. Du bekommst eine Datei mit der Endung .apkg.';
  ALTER TABLE "anki" ADD COLUMN "open_file_title" varchar DEFAULT 'Datei öffnen';
  ALTER TABLE "anki" ADD COLUMN "open_file_text" varchar DEFAULT 'Am Rechner doppelklicken, am Handy mit der Anki-App öffnen. Danach steht „Berliner Schnauze“ in deiner Deckliste. Falls nicht: in Anki „Datei“ und dann „Importieren“ wählen.';
  ALTER TABLE "anki" ADD COLUMN "sync_note" varchar DEFAULT 'Lernst du auf mehreren Geräten? Mit einem AnkiWeb-Konto bleibt dein Lernstand überall gleich.';
  ALTER TABLE "anki" ADD COLUMN "faq_heading" varchar DEFAULT 'Noch Fragen, wa?';
  ALTER TABLE "anki" ADD COLUMN "callout_text" varchar DEFAULT '{totalWords} Wörter Berliner Schnauze für {price}. Weniger als ’ne Currywurst mit Pommes, und neue Wörter kriegste ohne Aufpreis nachjeliefert.';
  ALTER TABLE "anki" ADD COLUMN "callout_text_no_price" varchar DEFAULT '{totalWords} Wörter Berliner Schnauze. Weniger als ’ne Currywurst mit Pommes, und neue Wörter kriegste ohne Aufpreis nachjeliefert.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_seo_title" varchar DEFAULT 'Berlinerisch lernen mit Anki-Karteikarten | Berliner Schnauze';
  ALTER TABLE "_anki_v" ADD COLUMN "version_seo_description" varchar DEFAULT 'Berliner Dialekt lernen mit Anki: Lite mit {liteWords} Wörtern kostenlos laden oder alle {totalWords} Wörter für einmalig {price}. Mit Übersetzung und Beispielen.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_seo_description_no_price" varchar DEFAULT 'Berliner Dialekt lernen mit Anki: Lite mit {liteWords} Wörtern kostenlos laden oder alle {totalWords} Wörter kaufen. Mit Übersetzung und Beispielen.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_title" varchar DEFAULT 'Berlinerisch lernen, Karte für Karte';
  ALTER TABLE "_anki_v" ADD COLUMN "version_intro" varchar DEFAULT 'Berliner Dialekt als Karteikarten für [Anki], mit Übersetzung und oft mit Beispielsatz. Jeden Tag ’n paar Minuten, und bald quatschst du wie ’n Ur-Berliner.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_hero_note" varchar DEFAULT 'Die Lite hat {liteWords} Wörter, die Full alle {totalWords} für einmalig {price}.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_hero_note_no_price" varchar DEFAULT 'Die Lite hat {liteWords} Wörter, die Full alle {totalWords}.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_plans_heading" varchar DEFAULT 'Erst mal reinschnuppern oder gleich dit volle Programm?';
  ALTER TABLE "_anki_v" ADD COLUMN "version_lite_note" varchar DEFAULT 'ohne Anmeldung';
  ALTER TABLE "_anki_v" ADD COLUMN "version_full_note" varchar DEFAULT 'einmal zahlen, kein Abo';
  ALTER TABLE "_anki_v" ADD COLUMN "version_full_fineprint" varchar DEFAULT 'Du zahlst sicher über Polar und lädst das Deck danach dort herunter.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_upgrade_lead" varchar DEFAULT 'Die Lite steckt in der Full schon drin.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_upgrade_text" varchar DEFAULT 'Du kannst also klein anfangen. Importierst du später die Full, behält Anki deinen Lernstand und ergänzt die {missingWords} Wörter, die noch fehlen.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_support_note" varchar DEFAULT 'Dein Kauf hilft, den Server und neue Wörter zu bezahlen. Was das Projekt kostet, steht auf der [Unterstützen-Seite].';
  ALTER TABLE "_anki_v" ADD COLUMN "version_dialect_heading" varchar DEFAULT 'Berliner Dialekt lernen, ooch inner U-Bahn';
  ALTER TABLE "_anki_v" ADD COLUMN "version_dialect_text" varchar DEFAULT 'Vorne steht das Berliner Wort, hinten die Bedeutung auf Hochdeutsch. Wo es passt, stehen auch der Artikel, bis zu zwei Beispielsätze und andere Wörter für dieselbe Sache dabei.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_source_text" varchar DEFAULT 'Die Karten kommen aus dem [Berliner Wörterbuch]. Jede hat einen Link zur Wortseite, dort findest du oft mehr zu Herkunft und Aussprache.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_audience_heading" varchar DEFAULT 'Für wen ist das was?';
  ALTER TABLE "_anki_v" ADD COLUMN "version_browse_text" varchar DEFAULT 'Erst mal nur stöbern? Dann schau in die [Themen] oder spiel eine Runde [Berliner oder nich?]';
  ALTER TABLE "_anki_v" ADD COLUMN "version_image_id" integer;
  ALTER TABLE "_anki_v" ADD COLUMN "version_image_caption" varchar DEFAULT 'Früher Kasten, heute App.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_image_alt" varchar DEFAULT 'Gezeichneter Karteikasten auf einer Bahnbank, eine orange Karte schaut heraus, daneben eine Stulle und eine Thermoskanne';
  ALTER TABLE "_anki_v" ADD COLUMN "version_anki_heading" varchar DEFAULT 'Wat is’n eigentlich Anki?';
  ALTER TABLE "_anki_v" ADD COLUMN "version_anki_text" varchar DEFAULT 'Anki ist eine Karteikarten-App. Sie merkt sich, was du schon kannst, und zeigt dir jede Karte kurz bevor du sie vergessen würdest.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_repetition_text" varchar DEFAULT 'Was sitzt, siehst du immer seltener. Was nicht sitzt, kommt bald wieder. Das Prinzip heißt verteilte Wiederholung, auf Englisch Spaced Repetition.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_pace_text" varchar DEFAULT 'Zehn neue Wörter am Tag sind ein guter Anfang. Damit hast du die Lite nach rund zwei Monaten einmal durch.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_start_heading" varchar DEFAULT 'So legste los';
  ALTER TABLE "_anki_v" ADD COLUMN "version_get_anki_title" varchar DEFAULT 'Anki holen';
  ALTER TABLE "_anki_v" ADD COLUMN "version_load_deck_title" varchar DEFAULT 'Deck laden';
  ALTER TABLE "_anki_v" ADD COLUMN "version_load_deck_text" varchar DEFAULT 'Am besten zuerst die Lite. Du bekommst eine Datei mit der Endung .apkg.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_open_file_title" varchar DEFAULT 'Datei öffnen';
  ALTER TABLE "_anki_v" ADD COLUMN "version_open_file_text" varchar DEFAULT 'Am Rechner doppelklicken, am Handy mit der Anki-App öffnen. Danach steht „Berliner Schnauze“ in deiner Deckliste. Falls nicht: in Anki „Datei“ und dann „Importieren“ wählen.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_sync_note" varchar DEFAULT 'Lernst du auf mehreren Geräten? Mit einem AnkiWeb-Konto bleibt dein Lernstand überall gleich.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_faq_heading" varchar DEFAULT 'Noch Fragen, wa?';
  ALTER TABLE "_anki_v" ADD COLUMN "version_callout_text" varchar DEFAULT '{totalWords} Wörter Berliner Schnauze für {price}. Weniger als ’ne Currywurst mit Pommes, und neue Wörter kriegste ohne Aufpreis nachjeliefert.';
  ALTER TABLE "_anki_v" ADD COLUMN "version_callout_text_no_price" varchar DEFAULT '{totalWords} Wörter Berliner Schnauze. Weniger als ’ne Currywurst mit Pommes, und neue Wörter kriegste ohne Aufpreis nachjeliefert.';
  ALTER TABLE "anki_audiences" ADD CONSTRAINT "anki_audiences_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."anki"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_anki_v_version_audiences" ADD CONSTRAINT "_anki_v_version_audiences_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_anki_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "anki_audiences_order_idx" ON "anki_audiences" USING btree ("_order");
  CREATE INDEX "anki_audiences_parent_id_idx" ON "anki_audiences" USING btree ("_parent_id");
  CREATE INDEX "_anki_v_version_audiences_order_idx" ON "_anki_v_version_audiences" USING btree ("_order");
  CREATE INDEX "_anki_v_version_audiences_parent_id_idx" ON "_anki_v_version_audiences" USING btree ("_parent_id");
  ALTER TABLE "anki" ADD CONSTRAINT "anki_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_anki_v" ADD CONSTRAINT "_anki_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "anki_image_idx" ON "anki" USING btree ("image_id");
  CREATE INDEX "_anki_v_version_version_image_idx" ON "_anki_v" USING btree ("version_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "anki_audiences" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_anki_v_version_audiences" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "anki_audiences" CASCADE;
  DROP TABLE "_anki_v_version_audiences" CASCADE;
  ALTER TABLE "anki" DROP CONSTRAINT "anki_image_id_media_id_fk";
  
  ALTER TABLE "_anki_v" DROP CONSTRAINT "_anki_v_version_image_id_media_id_fk";
  
  DROP INDEX "anki_image_idx";
  DROP INDEX "_anki_v_version_version_image_idx";
  ALTER TABLE "anki" DROP COLUMN "seo_title";
  ALTER TABLE "anki" DROP COLUMN "seo_description";
  ALTER TABLE "anki" DROP COLUMN "seo_description_no_price";
  ALTER TABLE "anki" DROP COLUMN "title";
  ALTER TABLE "anki" DROP COLUMN "intro";
  ALTER TABLE "anki" DROP COLUMN "hero_note";
  ALTER TABLE "anki" DROP COLUMN "hero_note_no_price";
  ALTER TABLE "anki" DROP COLUMN "plans_heading";
  ALTER TABLE "anki" DROP COLUMN "lite_note";
  ALTER TABLE "anki" DROP COLUMN "full_note";
  ALTER TABLE "anki" DROP COLUMN "full_fineprint";
  ALTER TABLE "anki" DROP COLUMN "upgrade_lead";
  ALTER TABLE "anki" DROP COLUMN "upgrade_text";
  ALTER TABLE "anki" DROP COLUMN "support_note";
  ALTER TABLE "anki" DROP COLUMN "dialect_heading";
  ALTER TABLE "anki" DROP COLUMN "dialect_text";
  ALTER TABLE "anki" DROP COLUMN "source_text";
  ALTER TABLE "anki" DROP COLUMN "audience_heading";
  ALTER TABLE "anki" DROP COLUMN "browse_text";
  ALTER TABLE "anki" DROP COLUMN "image_id";
  ALTER TABLE "anki" DROP COLUMN "image_caption";
  ALTER TABLE "anki" DROP COLUMN "image_alt";
  ALTER TABLE "anki" DROP COLUMN "anki_heading";
  ALTER TABLE "anki" DROP COLUMN "anki_text";
  ALTER TABLE "anki" DROP COLUMN "repetition_text";
  ALTER TABLE "anki" DROP COLUMN "pace_text";
  ALTER TABLE "anki" DROP COLUMN "start_heading";
  ALTER TABLE "anki" DROP COLUMN "get_anki_title";
  ALTER TABLE "anki" DROP COLUMN "load_deck_title";
  ALTER TABLE "anki" DROP COLUMN "load_deck_text";
  ALTER TABLE "anki" DROP COLUMN "open_file_title";
  ALTER TABLE "anki" DROP COLUMN "open_file_text";
  ALTER TABLE "anki" DROP COLUMN "sync_note";
  ALTER TABLE "anki" DROP COLUMN "faq_heading";
  ALTER TABLE "anki" DROP COLUMN "callout_text";
  ALTER TABLE "anki" DROP COLUMN "callout_text_no_price";
  ALTER TABLE "_anki_v" DROP COLUMN "version_seo_title";
  ALTER TABLE "_anki_v" DROP COLUMN "version_seo_description";
  ALTER TABLE "_anki_v" DROP COLUMN "version_seo_description_no_price";
  ALTER TABLE "_anki_v" DROP COLUMN "version_title";
  ALTER TABLE "_anki_v" DROP COLUMN "version_intro";
  ALTER TABLE "_anki_v" DROP COLUMN "version_hero_note";
  ALTER TABLE "_anki_v" DROP COLUMN "version_hero_note_no_price";
  ALTER TABLE "_anki_v" DROP COLUMN "version_plans_heading";
  ALTER TABLE "_anki_v" DROP COLUMN "version_lite_note";
  ALTER TABLE "_anki_v" DROP COLUMN "version_full_note";
  ALTER TABLE "_anki_v" DROP COLUMN "version_full_fineprint";
  ALTER TABLE "_anki_v" DROP COLUMN "version_upgrade_lead";
  ALTER TABLE "_anki_v" DROP COLUMN "version_upgrade_text";
  ALTER TABLE "_anki_v" DROP COLUMN "version_support_note";
  ALTER TABLE "_anki_v" DROP COLUMN "version_dialect_heading";
  ALTER TABLE "_anki_v" DROP COLUMN "version_dialect_text";
  ALTER TABLE "_anki_v" DROP COLUMN "version_source_text";
  ALTER TABLE "_anki_v" DROP COLUMN "version_audience_heading";
  ALTER TABLE "_anki_v" DROP COLUMN "version_browse_text";
  ALTER TABLE "_anki_v" DROP COLUMN "version_image_id";
  ALTER TABLE "_anki_v" DROP COLUMN "version_image_caption";
  ALTER TABLE "_anki_v" DROP COLUMN "version_image_alt";
  ALTER TABLE "_anki_v" DROP COLUMN "version_anki_heading";
  ALTER TABLE "_anki_v" DROP COLUMN "version_anki_text";
  ALTER TABLE "_anki_v" DROP COLUMN "version_repetition_text";
  ALTER TABLE "_anki_v" DROP COLUMN "version_pace_text";
  ALTER TABLE "_anki_v" DROP COLUMN "version_start_heading";
  ALTER TABLE "_anki_v" DROP COLUMN "version_get_anki_title";
  ALTER TABLE "_anki_v" DROP COLUMN "version_load_deck_title";
  ALTER TABLE "_anki_v" DROP COLUMN "version_load_deck_text";
  ALTER TABLE "_anki_v" DROP COLUMN "version_open_file_title";
  ALTER TABLE "_anki_v" DROP COLUMN "version_open_file_text";
  ALTER TABLE "_anki_v" DROP COLUMN "version_sync_note";
  ALTER TABLE "_anki_v" DROP COLUMN "version_faq_heading";
  ALTER TABLE "_anki_v" DROP COLUMN "version_callout_text";
  ALTER TABLE "_anki_v" DROP COLUMN "version_callout_text_no_price";`)
}
