import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_navigation_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__navigation_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_affiliate_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__affiliate_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_company_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__company_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_home_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_v_version_browse_links_icon" AS ENUM('audio', 'idiom', 'short', 'rhyme', 'random');
  CREATE TYPE "public"."enum__home_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_anki_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__anki_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_word_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__word_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "_navigation_v_version_main" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"link" varchar,
  	"rel" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_navigation_v_version_footer1" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"link" varchar,
  	"rel" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_navigation_v_version_footer2" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"link" varchar,
  	"rel" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_navigation_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version__status" "enum__navigation_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_affiliate_v_version_books" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"href" varchar,
  	"image_url" varchar,
  	"image_alt" varchar,
  	"badge" varchar,
  	"badge_modifier" varchar,
  	"alle_themen" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_affiliate_v_version_disclaimers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"plattform" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_affiliate_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version__status" "enum__affiliate_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_affiliate_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"themen_id" integer
  );
  
  CREATE TABLE "_company_v_version_platforms" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"link" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_company_v_version_wallets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"address" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_company_v_version_social_media" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"profile" varchar,
  	"rel_me" boolean,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_company_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version__status" "enum__company_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_company_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_home_v_version_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"headline" varchar,
  	"text" jsonb,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_version_browse_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"icon" "enum__home_v_version_browse_links_icon" DEFAULT 'random',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_version_sound_rules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"standard" varchar,
  	"berlin" varchar,
  	"example" varchar,
  	"rule" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_version_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" jsonb,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_intro" varchar,
  	"version_knowledge" jsonb,
  	"version_about_text" varchar,
  	"version__status" "enum__home_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_home_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"words_id" integer
  );
  
  CREATE TABLE "_anki_v_version_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_anki_v_version_lite_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_anki_v_version_full_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_anki_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_anki_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version__status" "enum__anki_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_word_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_story_prompt" varchar,
  	"version__status" "enum__word_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "navigation_main" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "navigation_main" ALTER COLUMN "link" DROP NOT NULL;
  ALTER TABLE "navigation_footer1" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "navigation_footer1" ALTER COLUMN "link" DROP NOT NULL;
  ALTER TABLE "navigation_footer2" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "navigation_footer2" ALTER COLUMN "link" DROP NOT NULL;
  ALTER TABLE "company_platforms" ALTER COLUMN "name" DROP NOT NULL;
  ALTER TABLE "company_platforms" ALTER COLUMN "link" DROP NOT NULL;
  ALTER TABLE "company_wallets" ALTER COLUMN "address" DROP NOT NULL;
  ALTER TABLE "company_social_media" ALTER COLUMN "label" DROP NOT NULL;
  ALTER TABLE "company_social_media" ALTER COLUMN "profile" DROP NOT NULL;
  ALTER TABLE "home_facts" ALTER COLUMN "headline" DROP NOT NULL;
  ALTER TABLE "home_facts" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "home_browse_links" ALTER COLUMN "label" DROP NOT NULL;
  ALTER TABLE "home_browse_links" ALTER COLUMN "href" DROP NOT NULL;
  ALTER TABLE "home_browse_links" ALTER COLUMN "icon" DROP NOT NULL;
  ALTER TABLE "home_sound_rules" ALTER COLUMN "standard" DROP NOT NULL;
  ALTER TABLE "home_sound_rules" ALTER COLUMN "berlin" DROP NOT NULL;
  ALTER TABLE "home_sound_rules" ALTER COLUMN "example" DROP NOT NULL;
  ALTER TABLE "home_sound_rules" ALTER COLUMN "rule" DROP NOT NULL;
  ALTER TABLE "home_faq" ALTER COLUMN "question" DROP NOT NULL;
  ALTER TABLE "home_faq" ALTER COLUMN "answer" DROP NOT NULL;
  ALTER TABLE "anki_steps" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "anki_steps" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "anki_lite_features" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "anki_full_features" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "anki_faqs" ALTER COLUMN "question" DROP NOT NULL;
  ALTER TABLE "anki_faqs" ALTER COLUMN "answer" DROP NOT NULL;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "home_update" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "word_page_update" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "anki_update" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "company_update" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "navigation_update" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "affiliate_update" boolean DEFAULT false;
  ALTER TABLE "navigation" ADD COLUMN "_status" "enum_navigation_status" DEFAULT 'draft';
  ALTER TABLE "affiliate" ADD COLUMN "_status" "enum_affiliate_status" DEFAULT 'draft';
  ALTER TABLE "company" ADD COLUMN "_status" "enum_company_status" DEFAULT 'draft';
  ALTER TABLE "home" ADD COLUMN "_status" "enum_home_status" DEFAULT 'draft';
  ALTER TABLE "anki" ADD COLUMN "_status" "enum_anki_status" DEFAULT 'draft';
  ALTER TABLE "word_page" ADD COLUMN "_status" "enum_word_page_status" DEFAULT 'draft';
  ALTER TABLE "_navigation_v_version_main" ADD CONSTRAINT "_navigation_v_version_main_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_navigation_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_navigation_v_version_footer1" ADD CONSTRAINT "_navigation_v_version_footer1_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_navigation_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_navigation_v_version_footer2" ADD CONSTRAINT "_navigation_v_version_footer2_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_navigation_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_affiliate_v_version_books" ADD CONSTRAINT "_affiliate_v_version_books_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_affiliate_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_affiliate_v_version_disclaimers" ADD CONSTRAINT "_affiliate_v_version_disclaimers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_affiliate_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_affiliate_v_rels" ADD CONSTRAINT "_affiliate_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_affiliate_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_affiliate_v_rels" ADD CONSTRAINT "_affiliate_v_rels_themen_fk" FOREIGN KEY ("themen_id") REFERENCES "public"."themen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_company_v_version_platforms" ADD CONSTRAINT "_company_v_version_platforms_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_company_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_company_v_version_wallets" ADD CONSTRAINT "_company_v_version_wallets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_company_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_company_v_version_social_media" ADD CONSTRAINT "_company_v_version_social_media_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_company_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_company_v_texts" ADD CONSTRAINT "_company_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_company_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_version_facts" ADD CONSTRAINT "_home_v_version_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_version_browse_links" ADD CONSTRAINT "_home_v_version_browse_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_version_sound_rules" ADD CONSTRAINT "_home_v_version_sound_rules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_version_faq" ADD CONSTRAINT "_home_v_version_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_words_fk" FOREIGN KEY ("words_id") REFERENCES "public"."words"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_anki_v_version_steps" ADD CONSTRAINT "_anki_v_version_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_anki_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_anki_v_version_lite_features" ADD CONSTRAINT "_anki_v_version_lite_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_anki_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_anki_v_version_full_features" ADD CONSTRAINT "_anki_v_version_full_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_anki_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_anki_v_version_faqs" ADD CONSTRAINT "_anki_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_anki_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "_navigation_v_version_main_order_idx" ON "_navigation_v_version_main" USING btree ("_order");
  CREATE INDEX "_navigation_v_version_main_parent_id_idx" ON "_navigation_v_version_main" USING btree ("_parent_id");
  CREATE INDEX "_navigation_v_version_footer1_order_idx" ON "_navigation_v_version_footer1" USING btree ("_order");
  CREATE INDEX "_navigation_v_version_footer1_parent_id_idx" ON "_navigation_v_version_footer1" USING btree ("_parent_id");
  CREATE INDEX "_navigation_v_version_footer2_order_idx" ON "_navigation_v_version_footer2" USING btree ("_order");
  CREATE INDEX "_navigation_v_version_footer2_parent_id_idx" ON "_navigation_v_version_footer2" USING btree ("_parent_id");
  CREATE INDEX "_navigation_v_version_version__status_idx" ON "_navigation_v" USING btree ("version__status");
  CREATE INDEX "_navigation_v_created_at_idx" ON "_navigation_v" USING btree ("created_at");
  CREATE INDEX "_navigation_v_updated_at_idx" ON "_navigation_v" USING btree ("updated_at");
  CREATE INDEX "_navigation_v_latest_idx" ON "_navigation_v" USING btree ("latest");
  CREATE INDEX "_affiliate_v_version_books_order_idx" ON "_affiliate_v_version_books" USING btree ("_order");
  CREATE INDEX "_affiliate_v_version_books_parent_id_idx" ON "_affiliate_v_version_books" USING btree ("_parent_id");
  CREATE INDEX "_affiliate_v_version_disclaimers_order_idx" ON "_affiliate_v_version_disclaimers" USING btree ("_order");
  CREATE INDEX "_affiliate_v_version_disclaimers_parent_id_idx" ON "_affiliate_v_version_disclaimers" USING btree ("_parent_id");
  CREATE INDEX "_affiliate_v_version_version__status_idx" ON "_affiliate_v" USING btree ("version__status");
  CREATE INDEX "_affiliate_v_created_at_idx" ON "_affiliate_v" USING btree ("created_at");
  CREATE INDEX "_affiliate_v_updated_at_idx" ON "_affiliate_v" USING btree ("updated_at");
  CREATE INDEX "_affiliate_v_latest_idx" ON "_affiliate_v" USING btree ("latest");
  CREATE INDEX "_affiliate_v_rels_order_idx" ON "_affiliate_v_rels" USING btree ("order");
  CREATE INDEX "_affiliate_v_rels_parent_idx" ON "_affiliate_v_rels" USING btree ("parent_id");
  CREATE INDEX "_affiliate_v_rels_path_idx" ON "_affiliate_v_rels" USING btree ("path");
  CREATE INDEX "_affiliate_v_rels_themen_id_idx" ON "_affiliate_v_rels" USING btree ("themen_id");
  CREATE INDEX "_company_v_version_platforms_order_idx" ON "_company_v_version_platforms" USING btree ("_order");
  CREATE INDEX "_company_v_version_platforms_parent_id_idx" ON "_company_v_version_platforms" USING btree ("_parent_id");
  CREATE INDEX "_company_v_version_wallets_order_idx" ON "_company_v_version_wallets" USING btree ("_order");
  CREATE INDEX "_company_v_version_wallets_parent_id_idx" ON "_company_v_version_wallets" USING btree ("_parent_id");
  CREATE INDEX "_company_v_version_social_media_order_idx" ON "_company_v_version_social_media" USING btree ("_order");
  CREATE INDEX "_company_v_version_social_media_parent_id_idx" ON "_company_v_version_social_media" USING btree ("_parent_id");
  CREATE INDEX "_company_v_version_version__status_idx" ON "_company_v" USING btree ("version__status");
  CREATE INDEX "_company_v_created_at_idx" ON "_company_v" USING btree ("created_at");
  CREATE INDEX "_company_v_updated_at_idx" ON "_company_v" USING btree ("updated_at");
  CREATE INDEX "_company_v_latest_idx" ON "_company_v" USING btree ("latest");
  CREATE INDEX "_company_v_texts_order_parent" ON "_company_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_home_v_version_facts_order_idx" ON "_home_v_version_facts" USING btree ("_order");
  CREATE INDEX "_home_v_version_facts_parent_id_idx" ON "_home_v_version_facts" USING btree ("_parent_id");
  CREATE INDEX "_home_v_version_browse_links_order_idx" ON "_home_v_version_browse_links" USING btree ("_order");
  CREATE INDEX "_home_v_version_browse_links_parent_id_idx" ON "_home_v_version_browse_links" USING btree ("_parent_id");
  CREATE INDEX "_home_v_version_sound_rules_order_idx" ON "_home_v_version_sound_rules" USING btree ("_order");
  CREATE INDEX "_home_v_version_sound_rules_parent_id_idx" ON "_home_v_version_sound_rules" USING btree ("_parent_id");
  CREATE INDEX "_home_v_version_faq_order_idx" ON "_home_v_version_faq" USING btree ("_order");
  CREATE INDEX "_home_v_version_faq_parent_id_idx" ON "_home_v_version_faq" USING btree ("_parent_id");
  CREATE INDEX "_home_v_version_version__status_idx" ON "_home_v" USING btree ("version__status");
  CREATE INDEX "_home_v_created_at_idx" ON "_home_v" USING btree ("created_at");
  CREATE INDEX "_home_v_updated_at_idx" ON "_home_v" USING btree ("updated_at");
  CREATE INDEX "_home_v_latest_idx" ON "_home_v" USING btree ("latest");
  CREATE INDEX "_home_v_rels_order_idx" ON "_home_v_rels" USING btree ("order");
  CREATE INDEX "_home_v_rels_parent_idx" ON "_home_v_rels" USING btree ("parent_id");
  CREATE INDEX "_home_v_rels_path_idx" ON "_home_v_rels" USING btree ("path");
  CREATE INDEX "_home_v_rels_words_id_idx" ON "_home_v_rels" USING btree ("words_id");
  CREATE INDEX "_anki_v_version_steps_order_idx" ON "_anki_v_version_steps" USING btree ("_order");
  CREATE INDEX "_anki_v_version_steps_parent_id_idx" ON "_anki_v_version_steps" USING btree ("_parent_id");
  CREATE INDEX "_anki_v_version_lite_features_order_idx" ON "_anki_v_version_lite_features" USING btree ("_order");
  CREATE INDEX "_anki_v_version_lite_features_parent_id_idx" ON "_anki_v_version_lite_features" USING btree ("_parent_id");
  CREATE INDEX "_anki_v_version_full_features_order_idx" ON "_anki_v_version_full_features" USING btree ("_order");
  CREATE INDEX "_anki_v_version_full_features_parent_id_idx" ON "_anki_v_version_full_features" USING btree ("_parent_id");
  CREATE INDEX "_anki_v_version_faqs_order_idx" ON "_anki_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_anki_v_version_faqs_parent_id_idx" ON "_anki_v_version_faqs" USING btree ("_parent_id");
  CREATE INDEX "_anki_v_version_version__status_idx" ON "_anki_v" USING btree ("version__status");
  CREATE INDEX "_anki_v_created_at_idx" ON "_anki_v" USING btree ("created_at");
  CREATE INDEX "_anki_v_updated_at_idx" ON "_anki_v" USING btree ("updated_at");
  CREATE INDEX "_anki_v_latest_idx" ON "_anki_v" USING btree ("latest");
  CREATE INDEX "_word_page_v_version_version__status_idx" ON "_word_page_v" USING btree ("version__status");
  CREATE INDEX "_word_page_v_created_at_idx" ON "_word_page_v" USING btree ("created_at");
  CREATE INDEX "_word_page_v_updated_at_idx" ON "_word_page_v" USING btree ("updated_at");
  CREATE INDEX "_word_page_v_latest_idx" ON "_word_page_v" USING btree ("latest");
  CREATE INDEX "navigation__status_idx" ON "navigation" USING btree ("_status");
  CREATE INDEX "affiliate__status_idx" ON "affiliate" USING btree ("_status");
  CREATE INDEX "company__status_idx" ON "company" USING btree ("_status");
  CREATE INDEX "home__status_idx" ON "home" USING btree ("_status");
  CREATE INDEX "anki__status_idx" ON "anki" USING btree ("_status");
  CREATE INDEX "word_page__status_idx" ON "word_page" USING btree ("_status");
  -- Existing globals are live: the new column defaults to draft.
  UPDATE "navigation" SET "_status" = 'published';
  UPDATE "affiliate" SET "_status" = 'published';
  UPDATE "company" SET "_status" = 'published';
  UPDATE "home" SET "_status" = 'published';
  UPDATE "anki" SET "_status" = 'published';
  UPDATE "word_page" SET "_status" = 'published';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "_navigation_v_version_main" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_navigation_v_version_footer1" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_navigation_v_version_footer2" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_navigation_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_affiliate_v_version_books" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_affiliate_v_version_disclaimers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_affiliate_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_affiliate_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_company_v_version_platforms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_company_v_version_wallets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_company_v_version_social_media" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_company_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_company_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_version_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_version_browse_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_version_sound_rules" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_version_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_anki_v_version_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_anki_v_version_lite_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_anki_v_version_full_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_anki_v_version_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_anki_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_word_page_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "_navigation_v_version_main" CASCADE;
  DROP TABLE "_navigation_v_version_footer1" CASCADE;
  DROP TABLE "_navigation_v_version_footer2" CASCADE;
  DROP TABLE "_navigation_v" CASCADE;
  DROP TABLE "_affiliate_v_version_books" CASCADE;
  DROP TABLE "_affiliate_v_version_disclaimers" CASCADE;
  DROP TABLE "_affiliate_v" CASCADE;
  DROP TABLE "_affiliate_v_rels" CASCADE;
  DROP TABLE "_company_v_version_platforms" CASCADE;
  DROP TABLE "_company_v_version_wallets" CASCADE;
  DROP TABLE "_company_v_version_social_media" CASCADE;
  DROP TABLE "_company_v" CASCADE;
  DROP TABLE "_company_v_texts" CASCADE;
  DROP TABLE "_home_v_version_facts" CASCADE;
  DROP TABLE "_home_v_version_browse_links" CASCADE;
  DROP TABLE "_home_v_version_sound_rules" CASCADE;
  DROP TABLE "_home_v_version_faq" CASCADE;
  DROP TABLE "_home_v" CASCADE;
  DROP TABLE "_home_v_rels" CASCADE;
  DROP TABLE "_anki_v_version_steps" CASCADE;
  DROP TABLE "_anki_v_version_lite_features" CASCADE;
  DROP TABLE "_anki_v_version_full_features" CASCADE;
  DROP TABLE "_anki_v_version_faqs" CASCADE;
  DROP TABLE "_anki_v" CASCADE;
  DROP TABLE "_word_page_v" CASCADE;
  DROP INDEX "navigation__status_idx";
  DROP INDEX "affiliate__status_idx";
  DROP INDEX "company__status_idx";
  DROP INDEX "home__status_idx";
  DROP INDEX "anki__status_idx";
  DROP INDEX "word_page__status_idx";
  ALTER TABLE "navigation_main" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "navigation_main" ALTER COLUMN "link" SET NOT NULL;
  ALTER TABLE "navigation_footer1" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "navigation_footer1" ALTER COLUMN "link" SET NOT NULL;
  ALTER TABLE "navigation_footer2" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "navigation_footer2" ALTER COLUMN "link" SET NOT NULL;
  ALTER TABLE "company_platforms" ALTER COLUMN "name" SET NOT NULL;
  ALTER TABLE "company_platforms" ALTER COLUMN "link" SET NOT NULL;
  ALTER TABLE "company_wallets" ALTER COLUMN "address" SET NOT NULL;
  ALTER TABLE "company_social_media" ALTER COLUMN "label" SET NOT NULL;
  ALTER TABLE "company_social_media" ALTER COLUMN "profile" SET NOT NULL;
  ALTER TABLE "home_facts" ALTER COLUMN "headline" SET NOT NULL;
  ALTER TABLE "home_facts" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "home_browse_links" ALTER COLUMN "label" SET NOT NULL;
  ALTER TABLE "home_browse_links" ALTER COLUMN "href" SET NOT NULL;
  ALTER TABLE "home_browse_links" ALTER COLUMN "icon" SET NOT NULL;
  ALTER TABLE "home_sound_rules" ALTER COLUMN "standard" SET NOT NULL;
  ALTER TABLE "home_sound_rules" ALTER COLUMN "berlin" SET NOT NULL;
  ALTER TABLE "home_sound_rules" ALTER COLUMN "example" SET NOT NULL;
  ALTER TABLE "home_sound_rules" ALTER COLUMN "rule" SET NOT NULL;
  ALTER TABLE "home_faq" ALTER COLUMN "question" SET NOT NULL;
  ALTER TABLE "home_faq" ALTER COLUMN "answer" SET NOT NULL;
  ALTER TABLE "anki_steps" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "anki_steps" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "anki_lite_features" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "anki_full_features" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "anki_faqs" ALTER COLUMN "question" SET NOT NULL;
  ALTER TABLE "anki_faqs" ALTER COLUMN "answer" SET NOT NULL;
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "home_update";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "word_page_update";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "anki_update";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "company_update";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "navigation_update";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "affiliate_update";
  ALTER TABLE "navigation" DROP COLUMN "_status";
  ALTER TABLE "affiliate" DROP COLUMN "_status";
  ALTER TABLE "company" DROP COLUMN "_status";
  ALTER TABLE "home" DROP COLUMN "_status";
  ALTER TABLE "anki" DROP COLUMN "_status";
  ALTER TABLE "word_page" DROP COLUMN "_status";
  DROP TYPE "public"."enum_navigation_status";
  DROP TYPE "public"."enum__navigation_v_version_status";
  DROP TYPE "public"."enum_affiliate_status";
  DROP TYPE "public"."enum__affiliate_v_version_status";
  DROP TYPE "public"."enum_company_status";
  DROP TYPE "public"."enum__company_v_version_status";
  DROP TYPE "public"."enum_home_status";
  DROP TYPE "public"."enum__home_v_version_browse_links_icon";
  DROP TYPE "public"."enum__home_v_version_status";
  DROP TYPE "public"."enum_anki_status";
  DROP TYPE "public"."enum__anki_v_version_status";
  DROP TYPE "public"."enum_word_page_status";
  DROP TYPE "public"."enum__word_page_v_version_status";`)
}
