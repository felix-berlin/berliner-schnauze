import type { APIRoute } from "astro";

import { fetchAllWords, type SiteWord, translationTexts } from "@services/payload/words.ts";
import { searchStatsOrEmpty } from "@services/searchStats.ts";
import { etagOf, jsonWithEtag } from "@utils/cacheHeaders.ts";
import { soundex } from "bs-shared/soundex";
import { promisify } from "node:util";
import { brotliCompress, constants } from "node:zlib";

import type { SearchEntry, Usage } from "@/lib/search/types";

/** The base fields only (what the BON game and the start page read); `SearchEntry` adds the search-page fields. */
export type OramaSearchIndex = ReturnType<typeof makeBaseEntry>;

/** Epoch ms of an ISO date, 0 when absent or invalid. */
const timestamp = (iso: string | null | undefined): number => (iso && Date.parse(iso)) || 0;

/**
 * Assembles the slim public entry from stored fields: nothing here may carry definitions, examples or sources.
 * Its shape is public (cached by the service worker on visitors' devices).
 */
function makeBaseEntry(word: SiteWord) {
  const { berlinerisch, derived } = word;
  // Editor-set types win over the automatic guess.
  const editorial = word.wordTypes.map((t) => t.name);
  const wordTypes = editorial.length
    ? editorial
    : [...new Set(derived.nlpTags.flatMap((t) => Object.values(t).flat()))];

  return {
    // Not in the Orama schema (stored whole, like the slug): the start page names the kind of the alternative word.
    alternatives: (word.alternativeWords ?? []).flatMap((w) => {
      const text = w.alternativeWord?.trim();
      return text ? [{ kind: w.kind ?? null, word: text }] : [];
    }),
    berlinerischWordTypes: wordTypes,
    dateTs: timestamp(word.publishedAt),
    modifiedTs: timestamp(word.contentModifiedAt),
    slug: word.slug,
    themen: word.themen.flatMap((t) => t.slug ?? []),
    wordComponents: derived.wordComponents ?? [],
    wordGroup: derived.wordGroup ?? "",
    wordProperties: {
      alternativeWords: (word.alternativeWords ?? []).flatMap(
        (w) => w.alternativeWord?.trim() || [],
      ),
      audioBerlinerisch: word.berlinerischAudio.length > 0,
      audioExamples: word.examples.some((e) => e.exampleAudio.length > 0),
      berlinerisch,
      berolinismus: !!word.berolinismus,
      characterLength: derived.characterLength ?? berlinerisch.length,
      consonantsCount: derived.consonantsCount ?? 0,
      multipleMeanings: (word.alternativeWords?.length ?? 0) > 0,
      syllablesCount: derived.syllablesCount ?? 0,
      translations: translationTexts(word),
      vowelsCount: derived.vowelsCount ?? 0,
    },
  };
}

export function makeOramaSearchIndex(
  word: SiteWord,
  stats?: { stories: number; usage?: Usage },
): SearchEntry {
  const base = makeBaseEntry(word);
  const { derived } = word;
  const examples = word.examples.length > 0;
  const facts = (word.facts?.length ?? 0) > 0;
  return {
    ...base,
    article: word.article ?? "",
    // The search list's play button; the url is public on the word page anyway.
    ...(word.berlinerischAudio[0] && { audio: word.berlinerischAudio[0].audio.url }),
    form: {
      length: derived.characterLength ?? word.berlinerisch.length,
      soundex: derived.soundexCode || soundex(word.berlinerisch),
      syllables: derived.syllablesCount ?? 0,
    },
    // Same conditions as the `gap` props of WordFactsCard / WordNetworkCard (plus examples and word audio).
    has: {
      examples,
      examplesAudio: base.wordProperties.audioExamples,
      facts,
      gap:
        !examples ||
        !facts ||
        !base.wordProperties.audioBerlinerisch ||
        (word.related?.length ?? 0) === 0,
      images: word.images.length > 0,
      stories: (stats?.stories ?? 0) > 0,
    },
    ...(stats?.usage && { usage: stats.usage }),
  };
}

// index.json and the server word db both need the entries: map (and serialize) each memoized words array once.
const indexByWords = new WeakMap<
  SiteWord[],
  { br?: Promise<Buffer>; entries: SearchEntry[]; etag: string; json: string }
>();

/** Off the main thread. Quality 9: the best one (11) takes about 60 times as long for another 10 %. */
const brotli = (json: string): Promise<Buffer> =>
  promisify(brotliCompress)(json, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } });

const searchIndex = async () => {
  const [words, stats] = await Promise.all([fetchAllWords(), searchStatsOrEmpty()]);
  let index = indexByWords.get(words);
  if (!index) {
    const entries = words.map((w) => makeOramaSearchIndex(w, stats.get(w.id)));
    const json = JSON.stringify(entries);
    indexByWords.set(words, (index = { entries, etag: etagOf(json), json }));
  }
  return index;
};

export const getSearchIndexEntries = async (): Promise<SearchEntry[]> =>
  (await searchIndex()).entries;

/**
 * Several MB of JSON: compressed once per index instead of by Traefik on every request, which passes a response with
 * Content-Encoding through. Smaller too, and Node no longer copies the whole text for each visitor.
 */
export const GET: APIRoute = async ({ request }) => {
  const index = await searchIndex();
  const response = jsonWithEtag(request, index.json, index.etag);
  response.headers.set("Vary", "Accept-Encoding");
  const acceptsBr = /\bbr\b(?!\s*;\s*q=0(\.0*)?\s*(,|$))/.test(
    request.headers.get("Accept-Encoding") ?? "",
  );
  if (response.status !== 200 || !acceptsBr) return response;
  try {
    const body = new Uint8Array(await (index.br ??= brotli(index.json)));
    response.headers.set("Content-Encoding", "br");
    return new Response(body, response);
  } catch (error) {
    // A kept rejection would fail every later request until the next edit.
    index.br = undefined;
    console.error("[search-index] Brotli failed, serving it uncompressed:", error);
    return response;
  }
};
