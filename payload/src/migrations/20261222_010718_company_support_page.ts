import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_support_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__support_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "support_page_amounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"amount" numeric,
  	"preselected" boolean DEFAULT false
  );
  
  CREATE TABLE "support_page_costs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"amount" numeric
  );
  
  CREATE TABLE "support_page_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "support_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"seo_title" varchar DEFAULT 'Berliner Schnauze unterstützen',
  	"seo_description" varchar DEFAULT 'Berliner Schnauze ist kostenlos. Wenn dir das Wörterbuch gefällt, kannst du es mit PayPal, GitHub Sponsors, Ko-fi, Buy me a coffee oder Krypto unterstützen.',
  	"title" varchar DEFAULT 'Haste ma ’nen Euro?',
  	"intro" varchar DEFAULT 'Berliner Schnauze ist kostenlos und bleibt es, ohne Paywall und ohne Anmeldung. Ich baue das Wörterbuch allein, nach Feierabend. Wenn es dir gefällt, kannst du hier etwas zurückgeben.',
  	"amounts_legend" varchar DEFAULT 'Was darf’s sein?',
  	"other_amount_label" varchar DEFAULT 'Anderer Betrag',
  	"platforms_intro" varchar DEFAULT 'Oder über eine dieser Plattformen',
  	"crypto_link_lead" varchar DEFAULT 'Lieber mit Krypto?',
  	"crypto_link_text" varchar DEFAULT 'Zu den Adressen',
  	"image_portrait_id" integer,
  	"image_landscape_id" integer,
  	"image_caption" varchar DEFAULT 'Ohne Musikanten, aber mit Hut.',
  	"image_alt" varchar DEFAULT 'Gezeichneter Leierkasten auf Kopfsteinpflaster, davor ein umgedrehter Hut mit ein paar Münzen',
  	"background_heading" varchar DEFAULT 'Was dahintersteckt',
  	"background_subline" varchar DEFAULT 'Meine Zeit schenke ich dem Projekt gern. Die laufenden Kosten zahle ich bisher aus eigener Tasche.',
  	"hours_label" varchar DEFAULT 'Zeit am Code',
  	"hours_note" varchar DEFAULT 'Gemessen mit Wakapi{seit}, live. Die Recherche zu den Wörtern ist nicht mitgezählt.',
  	"costs_label" varchar DEFAULT 'Kosten seit dem Start am {start}',
  	"costs_note" varchar DEFAULT 'Hochgerechnet: {monate} Monate mal die heutigen Kosten.',
  	"costs_as_of" timestamp(3) with time zone,
  	"project_start" timestamp(3) with time zone DEFAULT '2022-01-22',
  	"bon_thanks" varchar DEFAULT 'Danke, kiek ma wieder rin!',
  	"crypto_heading" varchar DEFAULT 'Mit Krypto',
  	"crypto_subline" varchar DEFAULT 'Adresse kopieren und im eigenen Wallet einfügen. Die Leerzeichen sind nur zum Lesen, kopiert wird ohne.',
  	"crypto_warning" varchar DEFAULT 'Nimm bitte das Netz, das bei der Adresse steht. Sonst kommt dein Geld womöglich nicht an.',
  	"help_heading" varchar DEFAULT 'Ohne Geld helfen',
  	"help_subline" varchar DEFAULT 'Ein Wort oder ein Link hilft genauso.',
  	"suggest_title" varchar DEFAULT 'Wort vorschlagen',
  	"suggest_text" varchar DEFAULT 'Fehlt ein Wort? Jeder Vorschlag macht das Wörterbuch besser.',
  	"report_title" varchar DEFAULT 'Fehler melden',
  	"report_text" varchar DEFAULT 'Direkt auf der Wortseite oder auf GitHub.',
  	"share_title" varchar DEFAULT 'Seite weitersagen',
  	"share_text" varchar DEFAULT 'Schick einen Link an Leute, die Berlin mögen.',
  	"star_title" varchar DEFAULT 'Stern auf GitHub geben',
  	"star_text" varchar DEFAULT 'Damit mehr Leute das Projekt finden.',
  	"faq_heading" varchar DEFAULT 'Gut zu wissen',
  	"closing" varchar DEFAULT 'Danke fürs Vorbeischauen, ob mit Euro oder ohne.',
  	"_status" "enum_support_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_support_page_v_version_amounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"amount" numeric,
  	"preselected" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_support_page_v_version_costs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"amount" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_support_page_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_support_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_seo_title" varchar DEFAULT 'Berliner Schnauze unterstützen',
  	"version_seo_description" varchar DEFAULT 'Berliner Schnauze ist kostenlos. Wenn dir das Wörterbuch gefällt, kannst du es mit PayPal, GitHub Sponsors, Ko-fi, Buy me a coffee oder Krypto unterstützen.',
  	"version_title" varchar DEFAULT 'Haste ma ’nen Euro?',
  	"version_intro" varchar DEFAULT 'Berliner Schnauze ist kostenlos und bleibt es, ohne Paywall und ohne Anmeldung. Ich baue das Wörterbuch allein, nach Feierabend. Wenn es dir gefällt, kannst du hier etwas zurückgeben.',
  	"version_amounts_legend" varchar DEFAULT 'Was darf’s sein?',
  	"version_other_amount_label" varchar DEFAULT 'Anderer Betrag',
  	"version_platforms_intro" varchar DEFAULT 'Oder über eine dieser Plattformen',
  	"version_crypto_link_lead" varchar DEFAULT 'Lieber mit Krypto?',
  	"version_crypto_link_text" varchar DEFAULT 'Zu den Adressen',
  	"version_image_portrait_id" integer,
  	"version_image_landscape_id" integer,
  	"version_image_caption" varchar DEFAULT 'Ohne Musikanten, aber mit Hut.',
  	"version_image_alt" varchar DEFAULT 'Gezeichneter Leierkasten auf Kopfsteinpflaster, davor ein umgedrehter Hut mit ein paar Münzen',
  	"version_background_heading" varchar DEFAULT 'Was dahintersteckt',
  	"version_background_subline" varchar DEFAULT 'Meine Zeit schenke ich dem Projekt gern. Die laufenden Kosten zahle ich bisher aus eigener Tasche.',
  	"version_hours_label" varchar DEFAULT 'Zeit am Code',
  	"version_hours_note" varchar DEFAULT 'Gemessen mit Wakapi{seit}, live. Die Recherche zu den Wörtern ist nicht mitgezählt.',
  	"version_costs_label" varchar DEFAULT 'Kosten seit dem Start am {start}',
  	"version_costs_note" varchar DEFAULT 'Hochgerechnet: {monate} Monate mal die heutigen Kosten.',
  	"version_costs_as_of" timestamp(3) with time zone,
  	"version_project_start" timestamp(3) with time zone DEFAULT '2022-01-22',
  	"version_bon_thanks" varchar DEFAULT 'Danke, kiek ma wieder rin!',
  	"version_crypto_heading" varchar DEFAULT 'Mit Krypto',
  	"version_crypto_subline" varchar DEFAULT 'Adresse kopieren und im eigenen Wallet einfügen. Die Leerzeichen sind nur zum Lesen, kopiert wird ohne.',
  	"version_crypto_warning" varchar DEFAULT 'Nimm bitte das Netz, das bei der Adresse steht. Sonst kommt dein Geld womöglich nicht an.',
  	"version_help_heading" varchar DEFAULT 'Ohne Geld helfen',
  	"version_help_subline" varchar DEFAULT 'Ein Wort oder ein Link hilft genauso.',
  	"version_suggest_title" varchar DEFAULT 'Wort vorschlagen',
  	"version_suggest_text" varchar DEFAULT 'Fehlt ein Wort? Jeder Vorschlag macht das Wörterbuch besser.',
  	"version_report_title" varchar DEFAULT 'Fehler melden',
  	"version_report_text" varchar DEFAULT 'Direkt auf der Wortseite oder auf GitHub.',
  	"version_share_title" varchar DEFAULT 'Seite weitersagen',
  	"version_share_text" varchar DEFAULT 'Schick einen Link an Leute, die Berlin mögen.',
  	"version_star_title" varchar DEFAULT 'Stern auf GitHub geben',
  	"version_star_text" varchar DEFAULT 'Damit mehr Leute das Projekt finden.',
  	"version_faq_heading" varchar DEFAULT 'Gut zu wissen',
  	"version_closing" varchar DEFAULT 'Danke fürs Vorbeischauen, ob mit Euro oder ohne.',
  	"version__status" "enum__support_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "support_page_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "support_page_update" boolean DEFAULT false;
  ALTER TABLE "company_platforms" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "company_platforms" ADD COLUMN "primary" boolean DEFAULT false;
  ALTER TABLE "_company_v_version_platforms" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "_company_v_version_platforms" ADD COLUMN "primary" boolean DEFAULT false;
  ALTER TABLE "support_page_amounts" ADD CONSTRAINT "support_page_amounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."support_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "support_page_costs" ADD CONSTRAINT "support_page_costs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."support_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "support_page_faqs" ADD CONSTRAINT "support_page_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."support_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "support_page" ADD CONSTRAINT "support_page_image_portrait_id_media_id_fk" FOREIGN KEY ("image_portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "support_page" ADD CONSTRAINT "support_page_image_landscape_id_media_id_fk" FOREIGN KEY ("image_landscape_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_support_page_v_version_amounts" ADD CONSTRAINT "_support_page_v_version_amounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_support_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_support_page_v_version_costs" ADD CONSTRAINT "_support_page_v_version_costs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_support_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_support_page_v_version_faqs" ADD CONSTRAINT "_support_page_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_support_page_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_support_page_v" ADD CONSTRAINT "_support_page_v_version_image_portrait_id_media_id_fk" FOREIGN KEY ("version_image_portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_support_page_v" ADD CONSTRAINT "_support_page_v_version_image_landscape_id_media_id_fk" FOREIGN KEY ("version_image_landscape_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "support_page_amounts_order_idx" ON "support_page_amounts" USING btree ("_order");
  CREATE INDEX "support_page_amounts_parent_id_idx" ON "support_page_amounts" USING btree ("_parent_id");
  CREATE INDEX "support_page_costs_order_idx" ON "support_page_costs" USING btree ("_order");
  CREATE INDEX "support_page_costs_parent_id_idx" ON "support_page_costs" USING btree ("_parent_id");
  CREATE INDEX "support_page_faqs_order_idx" ON "support_page_faqs" USING btree ("_order");
  CREATE INDEX "support_page_faqs_parent_id_idx" ON "support_page_faqs" USING btree ("_parent_id");
  CREATE INDEX "support_page_image_portrait_idx" ON "support_page" USING btree ("image_portrait_id");
  CREATE INDEX "support_page_image_landscape_idx" ON "support_page" USING btree ("image_landscape_id");
  CREATE INDEX "support_page__status_idx" ON "support_page" USING btree ("_status");
  CREATE INDEX "_support_page_v_version_amounts_order_idx" ON "_support_page_v_version_amounts" USING btree ("_order");
  CREATE INDEX "_support_page_v_version_amounts_parent_id_idx" ON "_support_page_v_version_amounts" USING btree ("_parent_id");
  CREATE INDEX "_support_page_v_version_costs_order_idx" ON "_support_page_v_version_costs" USING btree ("_order");
  CREATE INDEX "_support_page_v_version_costs_parent_id_idx" ON "_support_page_v_version_costs" USING btree ("_parent_id");
  CREATE INDEX "_support_page_v_version_faqs_order_idx" ON "_support_page_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_support_page_v_version_faqs_parent_id_idx" ON "_support_page_v_version_faqs" USING btree ("_parent_id");
  CREATE INDEX "_support_page_v_version_version_image_portrait_idx" ON "_support_page_v" USING btree ("version_image_portrait_id");
  CREATE INDEX "_support_page_v_version_version_image_landscape_idx" ON "_support_page_v" USING btree ("version_image_landscape_id");
  CREATE INDEX "_support_page_v_version_version__status_idx" ON "_support_page_v" USING btree ("version__status");
  CREATE INDEX "_support_page_v_created_at_idx" ON "_support_page_v" USING btree ("created_at");
  CREATE INDEX "_support_page_v_updated_at_idx" ON "_support_page_v" USING btree ("updated_at");
  CREATE INDEX "_support_page_v_latest_idx" ON "_support_page_v" USING btree ("latest");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "support_page_amounts" CASCADE;
  DROP TABLE "support_page_costs" CASCADE;
  DROP TABLE "support_page_faqs" CASCADE;
  DROP TABLE "support_page" CASCADE;
  DROP TABLE "_support_page_v_version_amounts" CASCADE;
  DROP TABLE "_support_page_v_version_costs" CASCADE;
  DROP TABLE "_support_page_v_version_faqs" CASCADE;
  DROP TABLE "_support_page_v" CASCADE;
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "support_page_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "support_page_update";
  ALTER TABLE "company_platforms" DROP COLUMN "subtitle";
  ALTER TABLE "company_platforms" DROP COLUMN "primary";
  ALTER TABLE "_company_v_version_platforms" DROP COLUMN "subtitle";
  ALTER TABLE "_company_v_version_platforms" DROP COLUMN "primary";
  DROP TYPE "public"."enum_support_page_status";
  DROP TYPE "public"."enum__support_page_v_version_status";`)
}
