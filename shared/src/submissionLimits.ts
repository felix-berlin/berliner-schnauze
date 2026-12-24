// Character limits and refusal messages of the visitor submissions, shared by the collections, the site's API routes
// and forms (`bs-shared/submissionLimits`): no payload/next/config imports. Each value is what its place enforced
// before; they differ on purpose or by history, so the names say where a limit applies.

export const TOO_LONG = "Ditt is ein bisken zu lang.";
export const MISSING = "Ohne Text wird dett nüscht.";

/** Slug of the word a contribution, report or story is about (request field `word`). */
export const WORD_SLUG_MAX = 200;

// Contribute form (`suggestions` of type example / fact / related) and error reports.
export const EXAMPLE_MAX = 200;
export const FACT_MAX = 1000;
export const RELATED_MAX = 60;
export const HIGHDEUTSCH_MAX = 200;
export const REPORT_TEXT_MAX = 1000;
export const REPORT_EMAIL_MAX = 200;

/** Name on a contribution or a story as the site's routes and form accept it (the `comments` column allows NAME_MAX). */
export const SUBMISSION_NAME_MAX = 40;
/** A Jeschichte as the site's route accepts it (the `comments` column allows COMMENT_MAX). */
export const STORY_TEXT_MAX = 500;

// Suggest-word form (`suggestions` of type word).
export const BERLINER_WORD_MAX = 100;
export const TRANSLATION_MAX = 300;
export const SUGGESTED_EXAMPLE_MAX = 1000;
export const SUGGESTER_NAME_MAX = 100;
export const SUGGESTER_MAIL_MAX = 254;

/** "Mehr zum Wort" of a word suggestion: per-row character limits and the row limits of the lists. */
export const ALTERNATIVE_SPELLING_MAX = 100;
export const ALTERNATIVE_SPELLINGS_MAX = 10;
export const ORIGIN_MAX = 1000;
export const ADDITIONAL_MEANING_MAX = 300;
export const ADDITIONAL_MEANINGS_MAX = 5;
export const ADDITIONAL_EXAMPLE_MAX = 1000;
export const ADDITIONAL_EXAMPLES_MAX = 5;
export const PLURAL_MAX = 100;
export const SUGGESTED_ARTICLES = ["der", "die", "das"] as const;

/** Sources of a word or fact suggestion (`suggestions.sources`) and of the published word and fact rows. */
export const SOURCE_TEXT_MAX = 200;
export const SOURCE_URL_MAX = 500;
export const SOURCES_MAX = 3;

/** Reason of a comment report. */
export const COMMENT_REPORT_REASON_MAX = 300;

/** A story or reply needs this much text. */
export const COMMENT_MIN = 5;
