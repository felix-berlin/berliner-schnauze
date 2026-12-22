/**
 * Seeds a small, invented data set for the Playwright e2e run (CI cannot use real word data: the repo is
 * public). Idempotent. Usage: `pnpm --filter payload-app seed:e2e` against a throwaway database.
 *
 * Keep exactly 28 words, and `abjang` at sorted index 4: the e2e server pins the word of the day to that index
 * (`pickWordOfTheDay`), so a new filler word must not sort before "abjang" (`tests/seed.test.ts` checks both).
 */
import type { Payload } from "payload";

import type { Word } from "../payload-types";

import { LOCAL_DB_HOSTS } from "../lib/localDb";
import { berlinDay } from "../lib/wordStats";
import { PNG_4X3, WAV } from "./fixtures";
import { seedHome } from "./homeSeed";
import { seedHomeStats } from "./homeStatsSeed";
import { LEGAL_BLOCKS, type LegalBlock } from "./legalContent";
import { affiliate, company, navigation, supportPage } from "./siteData";

export const E2E_WORD_SLUGS = [
  "aasen",
  "akademiebusen",
  "alex",
  "anmachen",
  "ballast-der-republik",
  "wa",
] as const;

/** The seed writes invented words: never let it near a real database. */
export function assertLocalDatabase(url: string | undefined): void {
  const parsed = url && URL.canParse(url) ? new URL(url) : undefined;
  const host = parsed?.hostname ?? "";
  // "postgres": the compose service (docker-smoke)
  if (!LOCAL_DB_HOSTS.has(host) && host !== "postgres") {
    throw new Error(
      `Refusing to seed "${host || String(url)}": only a local or compose database is allowed`,
    );
  }
  // The production compose database is "local" too: only throwaway databases (CI: bs_e2e, docker-smoke: bs_smoke).
  if (!/_(e2e|smoke)$/.test(parsed!.pathname.slice(1))) {
    throw new Error(
      `Refusing to seed database "${parsed!.pathname.slice(1)}": its name must end in _e2e or _smoke`,
    );
  }
}

/** Every slug/path the seed writes, so a test can remove exactly this data again from a shared database. */
const IMAGE_COUNT = 4;
const imagePath = (i: number) => (i === 0 ? "e2e/galerie.png" : `e2e/galerie-${i + 1}.png`);
const VOICES = [
  ["male", "stimme-m"],
  ["female", "stimme-w"],
] as const;

export const SEEDED = {
  // Built from the same constants the seeding loops use, so cleanup cannot drift from what is created.
  media: [
    ...Array.from({ length: IMAGE_COUNT }, (_, i) => imagePath(i)),
    ...VOICES.map(([, name]) => `e2e/${name}.wav`),
  ],
  pages: ["datenschutz", "impressum"],
  posts: ["berlinerisch-fuer-anfaenger"],
  changelogs: ["1.1.0", "1.0.0"],
};

const THEMEN = [
  ["essen-trinken", "Essen & Trinken"],
  ["kneipe-alkohol", "Kneipe & Alkohol"],
  ["alltag-wohnen", "Alltag & Wohnen"],
  ["bewegung-gehen", "Bewegung & Gehen"],
  ["beziehungen-soziales", "Beziehungen & Soziales"],
  ["arbeit-geld", "Arbeit & Geld"],
  ["gefuehle-charakter", "Gefühle & Charakter"],
  ["berlin-orte", "Berlin & Orte"],
  ["kleidung-aussehen", "Kleidung & Aussehen"],
  ["tiere-natur", "Tiere & Natur"],
] as const;

type SeedWord = {
  /** A plain string is a spelling variant; the full word shows all three kinds of the v23 head. */
  alternativeWords?: (string | { kind: "family" | "short" | "spelling"; word: string })[];
  /** Grammatical article shown after the headword (", die"). */
  article?: string;
  /** Voices of the word itself; `exampleVoices` on the first example. */
  voices?: ("female" | "male")[];
  berlinerisch: string;
  berolinismus?: boolean;
  examples?: { example: string; explanation?: string; voices?: ("female" | "male")[] }[];
  /** How many of the four seed images (see above) the word shows. */
  images?: number;
  ipa?: string;
  learnMore?: string;
  related?: string[];
  /**
   * Entries of the `related` array: the head shows the "gleich" ones as "Gleiche Bedeutung wie ...". A row has a
   * linked `slug` or only a `label` (a phrase without a word of its own); `by` is the public credit.
   */
  relations?: {
    by?: string;
    label?: string;
    note?: string;
    relation: "gleich" | "gegenteil" | "verwandt" | "redewendung";
    slug?: string;
  }[];
  /** Wissenswertes: kind, text and an optional public credit (`by`). */
  facts?: {
    by?: string;
    sources?: { text?: string; url?: string }[];
    kind: "anekdote" | "gebrauch" | "geschichte" | "herkunft" | "sonstiges";
    text: string;
  }[];
  /** Plural and the word the diminutive links to (any seed word: the layout is what counts). */
  grammar?: { diminutive?: string; plural?: string };
  /** Stressed syllable(s) as written in the Klang card. */
  stress?: string;
  slug: string;
  themen?: string[];
  translations: string[];
};

const WORDS: SeedWord[] = [
  {
    berlinerisch: "aasen",
    voices: ["male"],
    slug: "aasen",
    themen: ["alltag-wohnen"],
    translations: ["verschwenden", "vergeuden"],
    alternativeWords: ["veraasen"],
    examples: [
      { example: "Aase nich so mit dem Wasser.", explanation: "Verschwende das Wasser nicht." },
    ],
  },
  { berlinerisch: "ab", slug: "ab", themen: ["bewegung-gehen"], translations: ["weg"] },
  {
    berlinerisch: "Akademiebusen",
    images: 4,
    slug: "akademiebusen",
    themen: ["kleidung-aussehen"],
    translations: ["Zierfransen am Kleid"],
  },
  {
    // THE FULL WORD of the v18 word page: every card has data here, so one page shows every feature (head with IPA,
    // stress, voices, four images and the "Gleiche Bedeutung" line; word of the day on the pinned e2e day, trend badge
    // "Platz 4", O-Ton and four Jeschichten; examples with voices; Wissenswertes with credits; grammar with plural and
    // diminutive; all four relation kinds, one without a word of its own; "Mehr lesen"; a book; the poll
    // with its 120 votes). It is the word of the day on E2E_PINNED_DAY (index 4 of the 28 sorted ones: day number 20472 mod
    // the word count, so the count must stay a divisor of 20468 (28 or 34)). Extend this word instead of adding one.
    article: "die",
    berlinerisch: "Abjang",
    berolinismus: true,
    examples: [
      {
        example: "Der Abjang war janz leise.",
        explanation: "Der Weggang war ganz leise.",
        voices: ["male", "female"],
      },
      { example: "Kurz vor Abjang noch ma winken.", explanation: "Kurz vor dem Weggehen winken." },
    ],
    facts: [
      {
        by: "Erfundene Person",
        kind: "herkunft",
        sources: [
          { text: "Erfundenes Buch, Erfundene Autorin" },
          { text: "Erfundenes Lexikon", url: "https://example.test/lexikon" },
        ],
        text: "Erfundene Herkunft: das Wort soll aus einem Spaß unter Kollegen entstanden sein.",
      },
      {
        kind: "gebrauch",
        sources: [{ text: "Erfundene Quelle eins" }],
        text: "Erfundener Gebrauch: wird eher beim Abschied von Feiern gesagt als im Büro.",
      },
      {
        by: "Noch eine erfundene Person",
        kind: "anekdote",
        text: "Erfundene Anekdote: Auf einer Party soll jemand drei Stunden lang „Abjang“ gerufen haben.",
      },
    ],
    grammar: { diminutive: "abbeisser", plural: "die Abjänge" },
    images: 4,
    ipa: "ˈapjaŋ",
    learnMore: "https://example.org/abjang",
    related: ["anmachen", "alex", "wa"],
    relations: [
      { note: "erfundene Notiz", relation: "gleich", slug: "alex" },
      { relation: "gleich", slug: "anmachen" },
      { relation: "gegenteil", slug: "ab" },
      { by: "Erfundene Person", relation: "verwandt", slug: "bolle" },
      { label: "Abjang machen", note: "erfundene Redewendung", relation: "redewendung" },
    ],
    alternativeWords: [
      { kind: "spelling", word: "Abjank" },
      { kind: "short", word: "Abj" },
      { kind: "family", word: "Abjänge" },
    ],
    stress: "ˈAb",
    slug: "abjang",
    themen: ["bewegung-gehen", "alltag-wohnen"],
    translations: ["Abgang", "leises Verschwinden"],
    voices: ["male", "female"],
  },
  // Sounds and is spelled almost like "abjang": fills "Reimt sich auf" and "Ähnlich jeschrieben" of the full word.
  { berlinerisch: "Abjank", slug: "abjank", translations: ["erfundenes Testwort"] },
  {
    berlinerisch: "Alex",
    berolinismus: true,
    slug: "alex",
    themen: ["berlin-orte"],
    translations: ["Kurzform für den Alexanderplatz"],
  },
  {
    alternativeWords: ["anknipsen"],
    berlinerisch: "anmachen",
    voices: ["male", "female"],
    examples: [
      {
        example: "Mach ma det Licht an.",
        explanation: "Schalte das Licht ein.",
        voices: ["male", "female"],
      },
      { example: "Der hat mich anjemacht.", explanation: "Er hat mich forsch angesprochen." },
    ],
    learnMore: "https://example.org/anmachen",
    related: ["wa"],
    slug: "anmachen",
    themen: ["beziehungen-soziales", "alltag-wohnen"],
    translations: ["einschalten", "sich jemandem forsch nähern"],
  },
  {
    berlinerisch: "anmachn",
    slug: "anmachn",
    themen: ["beziehungen-soziales"],
    translations: ["Kurzform von anmachen"],
  },
  {
    berlinerisch: "Ballast der Republik",
    related: ["aasen", "alex"],
    slug: "ballast-der-republik",
    themen: ["berlin-orte"],
    translations: ["Spitzname für ein Gebäude"],
  },
  { berlinerisch: "wa", slug: "wa", translations: ["nicht wahr"] },
  // 36 letters and six meanings: long-word and many-meanings edge cases (invented).
  {
    berlinerisch: "Rinnsteinschwalbenbeobachtungsposten",
    slug: "rinnsteinschwalbenbeobachtungsposten",
    translations: [
      "Testbedeutung eins",
      "Testbedeutung zwei",
      "Testbedeutung drei",
      "Testbedeutung vier",
      "Testbedeutung fünf",
      "Testbedeutung sechs",
    ],
  },
  {
    berlinerisch: "Anmache",
    slug: "anmache",
    themen: ["beziehungen-soziales"],
    translations: ["plumpe Annäherung", "Versuch, sich jemandem zu nähern"],
  },
  {
    berlinerisch: "Anmacher",
    slug: "anmacher",
    themen: ["beziehungen-soziales"],
    translations: ["wer sich aufdringlich nähern will"],
  },
  {
    berlinerisch: "abbeißen",
    slug: "abbeissen",
    themen: ["essen-trinken"],
    translations: ["mit den Zähnen abtrennen"],
  },
  {
    berlinerisch: "Abbeißer",
    slug: "abbeisser",
    themen: ["essen-trinken"],
    translations: ["wer gern zubeißt"],
  },
  { berlinerisch: "Bolle", slug: "bolle", themen: ["essen-trinken"], translations: ["Zwiebel"] },
  {
    berlinerisch: "Bammel",
    slug: "bammel",
    themen: ["gefuehle-charakter"],
    translations: ["Angst"],
  },
  {
    berlinerisch: "Bulette",
    slug: "bulette",
    themen: ["essen-trinken"],
    translations: ["gebratene Hackfleischkugel"],
  },
  { berlinerisch: "Dette", slug: "dette", translations: ["das"] },
  { berlinerisch: "Icke", slug: "icke", translations: ["ich"] },
  { berlinerisch: "Kiez", slug: "kiez", themen: ["berlin-orte"], translations: ["Stadtviertel"] },
  {
    berlinerisch: "Kneipe",
    slug: "kneipe",
    themen: ["kneipe-alkohol"],
    translations: ["einfache Gaststätte"],
  },
  {
    berlinerisch: "Mädel",
    slug: "maedel",
    themen: ["beziehungen-soziales"],
    translations: ["junge Frau"],
  },
  {
    berlinerisch: "Pflaster",
    slug: "pflaster",
    themen: ["berlin-orte"],
    translations: ["Belag der Straße"],
  },
  {
    berlinerisch: "Schrippe",
    slug: "schrippe",
    themen: ["essen-trinken"],
    translations: ["Brötchen"],
  },
  {
    berlinerisch: "Stulle",
    slug: "stulle",
    themen: ["essen-trinken"],
    translations: ["belegtes Brot"],
  },
  { berlinerisch: "Ulk", slug: "ulk", themen: ["gefuehle-charakter"], translations: ["Spaß"] },
  {
    berlinerisch: "Zille",
    slug: "zille",
    themen: ["berlin-orte", "tiere-natur"],
    translations: ["Lastkahn auf der Spree"],
  },
];

/** Every seed word, for the test that keeps `docs/test-words.md` in step. */
export const SEED_WORD_SLUGS = WORDS.map((w) => w.slug);

export const seededSlugs = () => ({
  themen: THEMEN.map(([slug]) => slug),
  words: WORDS.map((w) => w.slug),
});

const text = (value: string) => ({
  detail: 0,
  format: 0,
  mode: "normal",
  style: "",
  text: value,
  type: "text",
  version: 1,
});
const heading = (value: string, tag: "h1" | "h2" | "h3" = "h1") => ({
  children: [text(value)],
  direction: "ltr",
  format: "",
  indent: 0,
  tag,
  type: "heading",
  version: 1,
});
const paragraph = (value: string) => ({
  children: [text(value)],
  direction: "ltr",
  format: "",
  indent: 0,
  textFormat: 0,
  type: "paragraph",
  version: 1,
});
const lexical = (...children: unknown[]) =>
  ({
    root: { children, direction: "ltr", format: "", indent: 0, type: "root", version: 1 },
  }) as never;

const list = (items: string[]) => ({
  children: items.map((item, i) => ({
    children: [text(item)],
    direction: "ltr",
    format: "",
    indent: 0,
    type: "listitem",
    value: i + 1,
    version: 1,
  })),
  direction: "ltr",
  format: "",
  indent: 0,
  listType: "bullet",
  start: 1,
  tag: "ul",
  type: "list",
  version: 1,
});

const legalContent = (blocks: LegalBlock[]) =>
  lexical(
    ...blocks.map(([tag, value]) =>
      tag === "ul" ? list(value) : tag === "p" ? paragraph(value) : heading(value, tag),
    ),
  );

/** `find` by `where`, then `update` or `create`: the seed can run any number of times. */
async function upsert(
  payload: Payload,
  collection: "themen" | "words" | "posts" | "pages" | "changelogs",
  where: Record<string, unknown>,
  data: Record<string, unknown>,
): Promise<{ id: number }> {
  // Every seeded collection has drafts: read the latest version, save live (published unless the data says otherwise).
  const { docs } = await payload.find({
    collection,
    depth: 0,
    limit: 1,
    where,
    draft: true,
  } as never);
  const options = { collection, data: { _status: "published", ...data }, depth: 0, draft: false };
  return (
    docs[0]
      ? payload.update({ ...options, id: docs[0].id } as never)
      : payload.create(options as never)
  ) as Promise<{ id: number }>;
}

export async function seedE2e(payload: Payload): Promise<void> {
  // Upload files outlive a dropped e2e database (payload/media): overwrite them, or Payload would store
  // stimme-m-1.wav, stimme-m-2.wav … on every fresh seed and the specs would not find the file names.
  // Media: four images for the word page and the post. Credits follow the CMS convention (description = attribution,
  // caption = fallback): plain, with a link, caption only, none.
  const imageMedia: { id: number }[] = [];
  for (const [i, data] of [
    {
      alt: "Testbild",
      caption: "Ein Testbild",
      description: lexical(paragraph("Erfundene Attribution: Beispielfoto, CC BY 4.0")),
    },
    {
      alt: "Zweites Testbild",
      caption: "Ein zweites Testbild",
      description: lexical({
        children: [
          text("Erfundene Attribution: "),
          {
            children: [text("Beispielquelle")],
            direction: "ltr",
            fields: { linkType: "custom", newTab: true, url: "https://example.org/quelle" },
            format: "",
            indent: 0,
            type: "link",
            version: 3,
          },
        ],
        direction: "ltr",
        format: "",
        indent: 0,
        textFormat: 0,
        type: "paragraph",
        version: 1,
      }),
    },
    { alt: "Drittes Testbild", caption: "Credit: Erfundene_Person", description: null },
    { alt: "Viertes Testbild", caption: null, description: null },
  ].entries()) {
    const wpPath = imagePath(i);
    const found = await payload.find({
      collection: "media",
      depth: 0,
      limit: 1,
      where: { wpPath: { equals: wpPath } },
    });
    imageMedia.push(
      found.docs[0]
        ? await payload.update({
            collection: "media",
            data,
            depth: 0,
            file: {
              data: PNG_4X3,
              mimetype: "image/png",
              name: wpPath.slice(4),
              size: PNG_4X3.length,
            },
            id: found.docs[0].id,
            overwriteExistingFiles: true,
          })
        : await payload.create({
            collection: "media",
            data: { ...data, wpPath },
            file: {
              data: PNG_4X3,
              mimetype: "image/png",
              name: wpPath.slice(4),
              size: PNG_4X3.length,
            },
            overwriteExistingFiles: true,
          }),
    );
  }
  const media = imageMedia[0]!;

  // Two voices: one silent WAV each.
  const voiceMedia = new Map<"female" | "male", number>();
  for (const [gender, name] of VOICES) {
    const wpPath = `e2e/${name}.wav`;
    const found = await payload.find({
      collection: "media",
      depth: 0,
      limit: 1,
      where: { wpPath: { equals: wpPath } },
    });
    const doc =
      found.docs[0] ??
      (await payload.create({
        collection: "media",
        data: { alt: `Stimme ${gender}`, wpPath },
        file: { data: WAV, mimetype: "audio/wav", name: `${name}.wav`, size: WAV.length },
        overwriteExistingFiles: true,
      }));
    voiceMedia.set(gender, doc.id);
  }
  const audioRows = (voices: ("female" | "male")[] = []) =>
    voices.map((gender) => ({ audio: voiceMedia.get(gender)!, gender }));

  const themaIds = new Map<string, number>();
  for (const [slug, name] of THEMEN) {
    const doc = await upsert(
      payload,
      "themen",
      { slug: { equals: slug } },
      { description: `Beispielwörter zum Thema ${name}.`, name, slug },
    );
    themaIds.set(slug, doc.id);
  }

  // The suggestion the public credits ("Danke an ...") of facts and related rows point to.
  const SUGGESTION_WORD = "Erfundener Vorschlag";
  const suggestion =
    (
      await payload.find({
        collection: "suggestions",
        depth: 0,
        limit: 1,
        where: { berlinerWord: { equals: SUGGESTION_WORD } },
      })
    ).docs[0] ??
    (await payload.create({
      collection: "suggestions",
      context: { skipCommentHooks: true },
      data: {
        berlinerWord: SUGGESTION_WORD,
        translation: "nur für die Namensnennung",
        type: "word",
      },
      depth: 0,
    }));

  const wordIds = new Map<string, number>();
  for (const w of WORDS) {
    const data: Partial<Word> & Record<string, unknown> = {
      _status: "published",
      alternativeWords: (w.alternativeWords ?? []).map((a) =>
        typeof a === "string"
          ? { alternativeWord: a, kind: "spelling" as const }
          : { alternativeWord: a.word, kind: a.kind },
      ),
      article: w.article ?? null,
      berlinerisch: w.berlinerisch,
      berlinerischAudio: audioRows(w.voices),
      berolinismus: w.berolinismus ?? false,
      facts: (w.facts ?? []).map(({ by, kind, sources, text }) => ({
        contributorName: by,
        contributorSuggestion: by ? suggestion.id : undefined,
        kind,
        sources,
        text: lexical(paragraph(text)),
      })),
      stress: w.stress ?? null,
      examples: (w.examples ?? []).map((e) => ({
        example: e.example,
        exampleAudio: audioRows(e.voices),
        exampleExplanation: e.explanation,
      })),
      images: imageMedia.slice(0, w.images ?? 0).map((m) => m.id),
      ipa: w.ipa ?? null,
      learnMore: w.learnMore ?? null,
      publishedAt: "2025-01-01T00:00:00.000Z",
      slug: w.slug,
      themen: (w.themen ?? []).map((t) => themaIds.get(t)!),
      translations: w.translations.map((translation) => ({ translation })),
    };
    wordIds.set(w.slug, (await upsert(payload, "words", { slug: { equals: w.slug } }, data)).id);
  }
  // Second pass: related words need every id.
  for (const w of WORDS.filter((x) => x.related)) {
    await payload.update({
      collection: "words",
      data: {
        ...(w.grammar && {
          grammar: {
            diminutive: w.grammar.diminutive ? wordIds.get(w.grammar.diminutive)! : null,
            plural: w.grammar.plural ?? null,
          },
        }),
        related: (w.relations ?? []).map(({ by, label, note, relation, slug }) => ({
          contributorName: by,
          contributorSuggestion: by ? suggestion.id : undefined,
          label,
          note,
          relation,
          word: slug ? wordIds.get(slug)! : undefined,
        })),
      },
      depth: 0,
      draft: false,
      id: wordIds.get(w.slug)!,
    });
  }

  // Invented views for the trend box: alex is #1 of the week (47 views, +370 % to the week before), anmachen #2, aasen #3 (12), eight fillers (10) behind.
  const STATS: [string, number[], number][] = [
    ["alex", [3, 5, 4, 8, 6, 9, 12], 10],
    ["anmachen", [1, 2, 3, 3, 4, 3, 4], 20],
    ["aasen", [1, 2, 1, 3, 2, 1, 2], 2],
    // abjang: 4th of the week (11 views, more than a filler's 10), for the "Gerade beliebt · Platz 4" badge of the head.
    ["abjang", [1, 1, 2, 1, 2, 2, 2], 4],
    // Eight fillers with 10 views each: with them "wa" (a few views from the pulse tests) is outside the top 10.
    ...["kiez", "kneipe", "bolle", "bulette", "bammel", "ulk", "zille", "stulle"].map(
      (s): [string, number[], number] => [s, [2, 1, 2, 1, 1, 2, 1], 0],
    ),
  ];
  // Pulse views of earlier e2e runs pile up on words outside STATS (e.g. "wa") and push them into the top 10: start from zero.
  await payload.delete({ collection: "word-stats", depth: 0, where: { id: { exists: true } } });
  const today = Date.parse(`${berlinDay()}T00:00:00Z`);
  const dayOf = (back: number) => new Date(today - back * 864e5).toISOString().slice(0, 10);
  for (const [slug, week, before] of STATS) {
    const word = wordIds.get(slug)!;
    // Last 7 days oldest first, then the previous week as one row on its first day.
    const rows = [
      ...week.map((views, i) => [dayOf(6 - i), views] as const),
      [dayOf(10), before] as const,
    ];
    for (const [day, views] of rows) {
      const { docs } = await payload.find({
        collection: "word-stats",
        depth: 0,
        limit: 1,
        where: { day: { equals: day }, word: { equals: word } },
      });
      if (docs[0])
        await payload.update({
          collection: "word-stats",
          data: { views },
          depth: 0,
          id: docs[0].id,
        });
      else
        await payload.create({
          collection: "word-stats",
          data: { audio: 0, clicks: 0, day, shares: 0, views, word },
          depth: 0,
        });
    }
  }

  // Invented Jeschichten for "anmachen" (the v18 word page shows 2 on mobile and 3 from 808px, so it needs more than 3).
  // skipCommentHooks: a create would otherwise mail the editors (the comment-count hooks only react to votes and
  // reports, which the seed does not create, so there is nothing to recount).
  for (const [i, bezirk] of (
    ["neukoelln", "pankow", "mitte", "spandau", "lichtenberg"] as const
  ).entries()) {
    const body = `Erfundene Jeschichte ${i + 1} zu anmachen.`;
    const { docs } = await payload.find({
      collection: "comments",
      depth: 0,
      limit: 1,
      where: { text: { equals: body }, word: { equals: wordIds.get("anmachen")! } },
    });
    if (!docs[0])
      await payload.create({
        collection: "comments",
        data: {
          authorName: `Tester ${i + 1}`,
          bezirk,
          status: "published",
          text: body,
          word: wordIds.get("anmachen")!,
        },
        context: { skipCommentHooks: true },
        depth: 0,
      });
  }

  // The O-Ton of "abjang": a featured Jeschichte (one per word), plus three more so the card has a list and the count reads 4.
  for (const [i, bezirk] of (["pankow", "mitte", "spandau", "reinickendorf"] as const).entries()) {
    const body = `Erfundene Jeschichte ${i + 1} zu abjang.`;
    const { docs } = await payload.find({
      collection: "comments",
      depth: 0,
      limit: 1,
      where: { text: { equals: body }, word: { equals: wordIds.get("abjang")! } },
    });
    if (!docs[0])
      await payload.create({
        collection: "comments",
        data: {
          authorName: `Tester ${i + 1}`,
          bezirk,
          featured: i === 0,
          status: "published",
          text: body,
          word: wordIds.get("abjang")!,
        },
        context: { skipCommentHooks: true },
        depth: 0,
      });
  }

  await upsert(
    payload,
    "posts",
    { slug: { equals: "berlinerisch-fuer-anfaenger" } },
    {
      _status: "published",
      content: lexical(
        paragraph("Ein erfundener Artikel für die Tests."),
        {
          fields: null,
          format: "",
          relationTo: "media",
          type: "upload",
          value: media.id,
          version: 3,
        },
        {
          children: [text("Ein erfundenes Zitat.")],
          direction: "ltr",
          format: "",
          indent: 0,
          type: "quote",
          version: 1,
        },
        paragraph("Und noch ein Absatz am Ende."),
      ),
      excerpt: "Ein erfundener Artikel für die Tests.",
      featuredImage: media.id,
      publishedAt: "2025-05-01T08:00:00.000Z",
      slug: "berlinerisch-fuer-anfaenger",
      title: "Berlinerisch für Anfänger",
    },
  );

  // „Was ist neu?“ lists more than one version (changelog.spec.ts).
  for (const [i, version] of SEEDED.changelogs.entries())
    await upsert(
      payload,
      "changelogs",
      { version: { equals: version } },
      {
        content: lexical(heading("Neu", "h2"), paragraph(`Erfundener Changelog ${version}.`)),
        description: `Erfundene Zusammenfassung ${version}.`,
        releaseDate: `2026-0${6 - i}-01T00:00:00.000Z`,
        title: `Erfundene Neuigkeiten (Version ${version})`,
        version,
      },
    );

  for (const [slug, title] of [
    ["datenschutz", "Datenschutz"],
    ["impressum", "Impressum"],
  ] as const) {
    await upsert(
      payload,
      "pages",
      { slug: { equals: slug } },
      {
        content: legalContent(LEGAL_BLOCKS[slug]),
        image: slug === "impressum" ? media.id : null,
        slug,
        title,
      },
    );
  }

  await payload.updateGlobal({ data: navigation as never, slug: "navigation" });
  await payload.updateGlobal({ data: company as never, slug: "company" });
  await payload.updateGlobal({
    data: { ...supportPage, imagePortrait: media.id, imageLandscape: media.id } as never,
    slug: "support-page",
  });
  // The first book is the one of "bewegung-gehen", the first thema of the full word "abjang" (the footer book card).
  await payload.updateGlobal({
    data: {
      ...affiliate,
      books: affiliate.books.map((book, i) =>
        Object.assign({}, book, i === 0 && { themen: [themaIds.get("bewegung-gehen")!] }),
      ),
    } as never,
    slug: "affiliate",
  });
  const home = await seedHome(payload);
  if (home.unavailable.length)
    console.warn(`seed e2e: home unavailable: ${home.unavailable.join(", ")}`);
  await seedHomeStats(payload);
}

// CLI entry (`payload run src/seed/e2e.ts`); tests import this module without running it.
if (!process.env.VITEST) {
  assertLocalDatabase(process.env.DATABASE_URL);
  const [{ getPayload }, { default: config }] = await Promise.all([
    import("payload"),
    import("../payload.config"),
  ]);
  await seedE2e(await getPayload({ config }));
  console.log("[seed] e2e data ready");
  process.exit(0);
}
