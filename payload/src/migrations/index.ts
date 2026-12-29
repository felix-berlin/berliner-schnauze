import * as migration_20261016_141727_initial from './20261016_141727_initial';
import * as migration_20261016_171825_media_description_rich_text from './20261016_171825_media_description_rich_text';
import * as migration_20261016_232524_seo_plugin_meta from './20261016_232524_seo_plugin_meta';
import * as migration_20261017_095811_suggestions from './20261017_095811_suggestions';
import * as migration_20261017_100125_redirects from './20261017_100125_redirects';
import * as migration_20261017_100905_drop_berliner_word_id from './20261017_100905_drop_berliner_word_id';
import * as migration_20261017_101928_company_platforms_wallets from './20261017_101928_company_platforms_wallets';
import * as migration_20261017_103801_seo_drop_og_twitter from './20261017_103801_seo_drop_og_twitter';
import * as migration_20261017_104452_schedule_publish_posts from './20261017_104452_schedule_publish_posts';
import * as migration_20261017_104729_pages_versions from './20261017_104729_pages_versions';
import * as migration_20261017_105011_content_globals from './20261017_105011_content_globals';
import * as migration_20261020_191940_drop_wp_id from './20261020_191940_drop_wp_id';
import * as migration_20261031_154929_word_comments from './20261031_154929_word_comments';
import * as migration_20261031_170133_comment_pseudonyms from './20261031_170133_comment_pseudonyms';
import * as migration_20261101_210000_clear_legacy_word_meta from './20261101_210000_clear_legacy_word_meta';
import * as migration_20261101_234120_mcp_api_keys from './20261101_234120_mcp_api_keys';
import * as migration_20261103_130124_suggestions_similar_words from './20261103_130124_suggestions_similar_words';
import * as migration_20261103_163400_word_feedback from './20261103_163400_word_feedback';
import * as migration_20261105_112655_word_stats from './20261105_112655_word_stats';
import * as migration_20261106_142557_retention_task from './20261106_142557_retention_task';
import * as migration_20261106_150000_hash_visitor_ids from './20261106_150000_hash_visitor_ids';
import * as migration_20261106_165028_feedback_visitor_nullable from './20261106_165028_feedback_visitor_nullable';
import * as migration_20261110_212112_bon_games from './20261110_212112_bon_games';
import * as migration_20261110_215311_bon_players from './20261110_215311_bon_players';
import * as migration_20261111_165631_bon_name_reports from './20261111_165631_bon_name_reports';
import * as migration_20261113_120000_hash_visitor_ids_catchup from './20261113_120000_hash_visitor_ids_catchup';
import * as migration_20261114_143627_bon_games_lookup_indexes from './20261114_143627_bon_games_lookup_indexes';
import * as migration_20261119_211428_trash_and_live_link from './20261119_211428_trash_and_live_link';
import * as migration_20261121_012437_home_page_fields_word_ipa from './20261121_012437_home_page_fields_word_ipa';
import * as migration_20261122_165037_comments_bezirk_featured from './20261122_165037_comments_bezirk_featured';
import * as migration_20261122_170310_reports from './20261122_170310_reports';
import * as migration_20261122_171522_suggestions_types from './20261122_171522_suggestions_types';
import * as migration_20261122_172739_word_v18_fields from './20261122_172739_word_v18_fields';
import * as migration_20261123_184457_fk_names_payload_3_94 from './20261123_184457_fk_names_payload_3_94';
import * as migration_20261123_190000_info_text_to_facts from './20261123_190000_info_text_to_facts';
import * as migration_20261123_191000_remove_comment_replies from './20261123_191000_remove_comment_replies';
import * as migration_20261123_192748_affiliate_alle_themen from './20261123_192748_affiliate_alle_themen';
import * as migration_20261123_201659_drop_word_info_text from './20261123_201659_drop_word_info_text';
import * as migration_20261127_113328_cache_stamp from './20261127_113328_cache_stamp';
import * as migration_20261127_143259_example_contributor from './20261127_143259_example_contributor';
import * as migration_20261201_203608_mcp_read_access from './20261201_203608_mcp_read_access';
import * as migration_20261201_204926_mcp_publish_tools from './20261201_204926_mcp_publish_tools';
import * as migration_20261201_205612_mcp_trash_tools from './20261201_205612_mcp_trash_tools';
import * as migration_20261201_210320_mcp_stats_tool from './20261201_210320_mcp_stats_tool';
import * as migration_20261201_213444_content_drafts from './20261201_213444_content_drafts';
import * as migration_20261201_214440_mcp_draft_writes from './20261201_214440_mcp_draft_writes';
import * as migration_20261201_215954_globals_drafts from './20261201_215954_globals_drafts';
import * as migration_20261201_220350_mcp_publish_global from './20261201_220350_mcp_publish_global';
import * as migration_20261205_170000_related_words_to_related from './20261205_170000_related_words_to_related';
import * as migration_20261205_180000_drop_words_related_words from './20261205_180000_drop_words_related_words';
import * as migration_20261205_215719_comments_by_operator from './20261205_215719_comments_by_operator';
import * as migration_20261205_222130_alternative_word_kind from './20261205_222130_alternative_word_kind';
import * as migration_20261206_120000_alternative_word_kind_values from './20261206_120000_alternative_word_kind_values';
import * as migration_20261208_220545_suggestion_sources from './20261208_220545_suggestion_sources';
import * as migration_20261209_143833_mcp_redirects_create from './20261209_143833_mcp_redirects_create';
import * as migration_20261209_150949_drop_facts_source from './20261209_150949_drop_facts_source';
import * as migration_20261216_001522_mcp_media_post_images from './20261216_001522_mcp_media_post_images';
import * as migration_20261216_123004_changelogs from './20261216_123004_changelogs';
import * as migration_20261216_140904_changelog_hero_image from './20261216_140904_changelog_hero_image';
import * as migration_20261220_204951_themen_h1 from './20261220_204951_themen_h1';
import * as migration_20261221_170910_suggestions_more_word_fields from './20261221_170910_suggestions_more_word_fields';
import * as migration_20261222_010718_company_support_page from './20261222_010718_company_support_page';
import * as migration_20261222_030149_page_image from './20261222_030149_page_image';
import * as migration_20261222_132942_mcp_bulk_tools from './20261222_132942_mcp_bulk_tools';
import * as migration_20261222_141101_anki_v1 from './20261222_141101_anki_v1';
import * as migration_20261224_031552_mcp_text_tools from './20261224_031552_mcp_text_tools';
import * as migration_20261224_120000_drop_donation_highlights from './20261224_120000_drop_donation_highlights';
import * as migration_20261229_222914_mcp_media_tools from './20261229_222914_mcp_media_tools';

export const migrations = [
  {
    up: migration_20261016_141727_initial.up,
    down: migration_20261016_141727_initial.down,
    name: '20261016_141727_initial',
  },
  {
    up: migration_20261016_171825_media_description_rich_text.up,
    down: migration_20261016_171825_media_description_rich_text.down,
    name: '20261016_171825_media_description_rich_text',
  },
  {
    up: migration_20261016_232524_seo_plugin_meta.up,
    down: migration_20261016_232524_seo_plugin_meta.down,
    name: '20261016_232524_seo_plugin_meta',
  },
  {
    up: migration_20261017_095811_suggestions.up,
    down: migration_20261017_095811_suggestions.down,
    name: '20261017_095811_suggestions',
  },
  {
    up: migration_20261017_100125_redirects.up,
    down: migration_20261017_100125_redirects.down,
    name: '20261017_100125_redirects',
  },
  {
    up: migration_20261017_100905_drop_berliner_word_id.up,
    down: migration_20261017_100905_drop_berliner_word_id.down,
    name: '20261017_100905_drop_berliner_word_id',
  },
  {
    up: migration_20261017_101928_company_platforms_wallets.up,
    down: migration_20261017_101928_company_platforms_wallets.down,
    name: '20261017_101928_company_platforms_wallets',
  },
  {
    up: migration_20261017_103801_seo_drop_og_twitter.up,
    down: migration_20261017_103801_seo_drop_og_twitter.down,
    name: '20261017_103801_seo_drop_og_twitter',
  },
  {
    up: migration_20261017_104452_schedule_publish_posts.up,
    down: migration_20261017_104452_schedule_publish_posts.down,
    name: '20261017_104452_schedule_publish_posts',
  },
  {
    up: migration_20261017_104729_pages_versions.up,
    down: migration_20261017_104729_pages_versions.down,
    name: '20261017_104729_pages_versions',
  },
  {
    up: migration_20261017_105011_content_globals.up,
    down: migration_20261017_105011_content_globals.down,
    name: '20261017_105011_content_globals',
  },
  {
    up: migration_20261020_191940_drop_wp_id.up,
    down: migration_20261020_191940_drop_wp_id.down,
    name: '20261020_191940_drop_wp_id',
  },
  {
    up: migration_20261031_154929_word_comments.up,
    down: migration_20261031_154929_word_comments.down,
    name: '20261031_154929_word_comments',
  },
  {
    up: migration_20261031_170133_comment_pseudonyms.up,
    down: migration_20261031_170133_comment_pseudonyms.down,
    name: '20261031_170133_comment_pseudonyms',
  },
  {
    up: migration_20261101_210000_clear_legacy_word_meta.up,
    down: migration_20261101_210000_clear_legacy_word_meta.down,
    name: '20261101_210000_clear_legacy_word_meta',
  },
  {
    up: migration_20261101_234120_mcp_api_keys.up,
    down: migration_20261101_234120_mcp_api_keys.down,
    name: '20261101_234120_mcp_api_keys',
  },
  {
    up: migration_20261103_130124_suggestions_similar_words.up,
    down: migration_20261103_130124_suggestions_similar_words.down,
    name: '20261103_130124_suggestions_similar_words',
  },
  {
    up: migration_20261103_163400_word_feedback.up,
    down: migration_20261103_163400_word_feedback.down,
    name: '20261103_163400_word_feedback',
  },
  {
    up: migration_20261105_112655_word_stats.up,
    down: migration_20261105_112655_word_stats.down,
    name: '20261105_112655_word_stats',
  },
  {
    up: migration_20261106_142557_retention_task.up,
    down: migration_20261106_142557_retention_task.down,
    name: '20261106_142557_retention_task',
  },
  {
    up: migration_20261106_150000_hash_visitor_ids.up,
    down: migration_20261106_150000_hash_visitor_ids.down,
    name: '20261106_150000_hash_visitor_ids',
  },
  {
    up: migration_20261106_165028_feedback_visitor_nullable.up,
    down: migration_20261106_165028_feedback_visitor_nullable.down,
    name: '20261106_165028_feedback_visitor_nullable',
  },
  {
    up: migration_20261110_212112_bon_games.up,
    down: migration_20261110_212112_bon_games.down,
    name: '20261110_212112_bon_games',
  },
  {
    up: migration_20261110_215311_bon_players.up,
    down: migration_20261110_215311_bon_players.down,
    name: '20261110_215311_bon_players',
  },
  {
    up: migration_20261111_165631_bon_name_reports.up,
    down: migration_20261111_165631_bon_name_reports.down,
    name: '20261111_165631_bon_name_reports',
  },
  {
    up: migration_20261113_120000_hash_visitor_ids_catchup.up,
    down: migration_20261113_120000_hash_visitor_ids_catchup.down,
    name: '20261113_120000_hash_visitor_ids_catchup',
  },
  {
    up: migration_20261114_143627_bon_games_lookup_indexes.up,
    down: migration_20261114_143627_bon_games_lookup_indexes.down,
    name: '20261114_143627_bon_games_lookup_indexes',
  },
  {
    up: migration_20261119_211428_trash_and_live_link.up,
    down: migration_20261119_211428_trash_and_live_link.down,
    name: '20261119_211428_trash_and_live_link',
  },
  {
    up: migration_20261121_012437_home_page_fields_word_ipa.up,
    down: migration_20261121_012437_home_page_fields_word_ipa.down,
    name: '20261121_012437_home_page_fields_word_ipa',
  },
  {
    up: migration_20261122_165037_comments_bezirk_featured.up,
    down: migration_20261122_165037_comments_bezirk_featured.down,
    name: '20261122_165037_comments_bezirk_featured',
  },
  {
    up: migration_20261122_170310_reports.up,
    down: migration_20261122_170310_reports.down,
    name: '20261122_170310_reports',
  },
  {
    up: migration_20261122_171522_suggestions_types.up,
    down: migration_20261122_171522_suggestions_types.down,
    name: '20261122_171522_suggestions_types',
  },
  {
    up: migration_20261122_172739_word_v18_fields.up,
    down: migration_20261122_172739_word_v18_fields.down,
    name: '20261122_172739_word_v18_fields',
  },
  {
    up: migration_20261123_184457_fk_names_payload_3_94.up,
    down: migration_20261123_184457_fk_names_payload_3_94.down,
    name: '20261123_184457_fk_names_payload_3_94',
  },
  {
    up: migration_20261123_190000_info_text_to_facts.up,
    down: migration_20261123_190000_info_text_to_facts.down,
    name: '20261123_190000_info_text_to_facts',
  },
  {
    up: migration_20261123_191000_remove_comment_replies.up,
    down: migration_20261123_191000_remove_comment_replies.down,
    name: '20261123_191000_remove_comment_replies',
  },
  {
    up: migration_20261123_192748_affiliate_alle_themen.up,
    down: migration_20261123_192748_affiliate_alle_themen.down,
    name: '20261123_192748_affiliate_alle_themen',
  },
  {
    up: migration_20261123_201659_drop_word_info_text.up,
    down: migration_20261123_201659_drop_word_info_text.down,
    name: '20261123_201659_drop_word_info_text',
  },
  {
    up: migration_20261127_113328_cache_stamp.up,
    down: migration_20261127_113328_cache_stamp.down,
    name: '20261127_113328_cache_stamp',
  },
  {
    up: migration_20261127_143259_example_contributor.up,
    down: migration_20261127_143259_example_contributor.down,
    name: '20261127_143259_example_contributor',
  },
  {
    up: migration_20261201_203608_mcp_read_access.up,
    down: migration_20261201_203608_mcp_read_access.down,
    name: '20261201_203608_mcp_read_access',
  },
  {
    up: migration_20261201_204926_mcp_publish_tools.up,
    down: migration_20261201_204926_mcp_publish_tools.down,
    name: '20261201_204926_mcp_publish_tools',
  },
  {
    up: migration_20261201_205612_mcp_trash_tools.up,
    down: migration_20261201_205612_mcp_trash_tools.down,
    name: '20261201_205612_mcp_trash_tools',
  },
  {
    up: migration_20261201_210320_mcp_stats_tool.up,
    down: migration_20261201_210320_mcp_stats_tool.down,
    name: '20261201_210320_mcp_stats_tool',
  },
  {
    up: migration_20261201_213444_content_drafts.up,
    down: migration_20261201_213444_content_drafts.down,
    name: '20261201_213444_content_drafts',
  },
  {
    up: migration_20261201_214440_mcp_draft_writes.up,
    down: migration_20261201_214440_mcp_draft_writes.down,
    name: '20261201_214440_mcp_draft_writes',
  },
  {
    up: migration_20261201_215954_globals_drafts.up,
    down: migration_20261201_215954_globals_drafts.down,
    name: '20261201_215954_globals_drafts',
  },
  {
    up: migration_20261201_220350_mcp_publish_global.up,
    down: migration_20261201_220350_mcp_publish_global.down,
    name: '20261201_220350_mcp_publish_global',
  },
  {
    up: migration_20261205_170000_related_words_to_related.up,
    down: migration_20261205_170000_related_words_to_related.down,
    name: '20261205_170000_related_words_to_related',
  },
  {
    up: migration_20261205_180000_drop_words_related_words.up,
    down: migration_20261205_180000_drop_words_related_words.down,
    name: '20261205_180000_drop_words_related_words',
  },
  {
    up: migration_20261205_215719_comments_by_operator.up,
    down: migration_20261205_215719_comments_by_operator.down,
    name: '20261205_215719_comments_by_operator',
  },
  {
    up: migration_20261205_222130_alternative_word_kind.up,
    down: migration_20261205_222130_alternative_word_kind.down,
    name: '20261205_222130_alternative_word_kind',
  },
  {
    up: migration_20261206_120000_alternative_word_kind_values.up,
    down: migration_20261206_120000_alternative_word_kind_values.down,
    name: '20261206_120000_alternative_word_kind_values',
  },
  {
    up: migration_20261208_220545_suggestion_sources.up,
    down: migration_20261208_220545_suggestion_sources.down,
    name: '20261208_220545_suggestion_sources',
  },
  {
    up: migration_20261209_143833_mcp_redirects_create.up,
    down: migration_20261209_143833_mcp_redirects_create.down,
    name: '20261209_143833_mcp_redirects_create',
  },
  {
    up: migration_20261209_150949_drop_facts_source.up,
    down: migration_20261209_150949_drop_facts_source.down,
    name: '20261209_150949_drop_facts_source',
  },
  {
    up: migration_20261216_001522_mcp_media_post_images.up,
    down: migration_20261216_001522_mcp_media_post_images.down,
    name: '20261216_001522_mcp_media_post_images',
  },
  {
    up: migration_20261216_123004_changelogs.up,
    down: migration_20261216_123004_changelogs.down,
    name: '20261216_123004_changelogs',
  },
  {
    up: migration_20261216_140904_changelog_hero_image.up,
    down: migration_20261216_140904_changelog_hero_image.down,
    name: '20261216_140904_changelog_hero_image',
  },
  {
    up: migration_20261220_204951_themen_h1.up,
    down: migration_20261220_204951_themen_h1.down,
    name: '20261220_204951_themen_h1',
  },
  {
    up: migration_20261221_170910_suggestions_more_word_fields.up,
    down: migration_20261221_170910_suggestions_more_word_fields.down,
    name: '20261221_170910_suggestions_more_word_fields',
  },
  {
    up: migration_20261222_010718_company_support_page.up,
    down: migration_20261222_010718_company_support_page.down,
    name: '20261222_010718_company_support_page',
  },
  {
    up: migration_20261222_030149_page_image.up,
    down: migration_20261222_030149_page_image.down,
    name: '20261222_030149_page_image',
  },
  {
    up: migration_20261222_132942_mcp_bulk_tools.up,
    down: migration_20261222_132942_mcp_bulk_tools.down,
    name: '20261222_132942_mcp_bulk_tools',
  },
  {
    up: migration_20261222_141101_anki_v1.up,
    down: migration_20261222_141101_anki_v1.down,
    name: '20261222_141101_anki_v1',
  },
  {
    up: migration_20261224_031552_mcp_text_tools.up,
    down: migration_20261224_031552_mcp_text_tools.down,
    name: '20261224_031552_mcp_text_tools',
  },
  {
    up: migration_20261224_120000_drop_donation_highlights.up,
    down: migration_20261224_120000_drop_donation_highlights.down,
    name: '20261224_120000_drop_donation_highlights',
  },
  {
    up: migration_20261229_222914_mcp_media_tools.up,
    down: migration_20261229_222914_mcp_media_tools.down,
    name: '20261229_222914_mcp_media_tools'
  },
];
