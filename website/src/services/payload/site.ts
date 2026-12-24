import type { Affiliate, Config } from "payload-app";

import { ttl } from "@services/cache.ts";
import { getPayloadClient, sizedImage } from "@services/payload.ts";
import {
  ANKI_AUDIENCES,
  ANKI_FAQS,
  ANKI_FULL_FEATURES,
  ANKI_LITE_FEATURES,
  ANKI_TEXTS,
  type AnkiTextKey,
} from "payload-app/anki-page";

/** A global, cached for a minute. `depth: 1` where uploads are needed as documents. */
export const global = <S extends keyof Config["globals"]>(
  slug: S,
  depth = 0,
  select?: Config["globalsSelect"][S],
) =>
  ttl(
    60_000,
    async () =>
      (await getPayloadClient()).findGlobal({
        depth,
        slug,
        ...(select && { select: select as never }),
      }) as Promise<Config["globals"][S]>,
  );

const navigation = global("navigation");
const affiliate = global("affiliate");
const company = global("company");
// `facts` and `steps` are unused: not reading them lets the next release drop their tables.
const home = global("home", 0, { facts: false });
const anki = global("anki", 1, { steps: false });
const wordPage = global("word-page");

export interface MenuItem {
  description?: string;
  link: string;
  rel?: string;
  title: string;
}

export const fetchMenu = async (menu: "main" | "footer1" | "footer2"): Promise<MenuItem[]> =>
  ((await navigation())[menu] ?? []).flatMap((row) =>
    row.title && row.link
      ? [
          {
            link: row.link,
            title: row.title,
            ...(row.rel ? { rel: row.rel } : {}),
            ...(row.description ? { description: row.description } : {}),
          },
        ]
      : [],
  );

interface AffiliateData {
  books: NonNullable<Affiliate["books"]>;
  disclaimers: NonNullable<Affiliate["disclaimers"]>;
}

export const fetchAffiliateData = async (): Promise<AffiliateData> => {
  const data = await affiliate();
  return { books: data.books ?? [], disclaimers: data.disclaimers ?? [] };
};

export interface FundingPlatform {
  link: string;
  name: string;
  primary?: boolean | undefined;
  subtitle?: string | undefined;
}

export interface FundingWallet {
  address: string;
  chains: string[];
}

interface FundingData {
  platforms: FundingPlatform[];
  wallets: FundingWallet[];
}

export const fetchFundingData = async (): Promise<FundingData> => {
  const { platforms, wallets } = await company();
  return {
    platforms: (platforms ?? []).map(({ link, name, primary, subtitle }) => ({
      link: link.trim(),
      name,
      primary: primary || undefined,
      subtitle: subtitle?.trim() || undefined,
    })),
    wallets: (wallets ?? []).map(({ address, chains }) => ({
      address: address.trim(),
      chains: chains ?? [],
    })),
  };
};

type SocialMenuItem = Omit<MenuItem, "description">;

export const fetchSocialMenu = async (): Promise<SocialMenuItem[]> =>
  ((await company()).socialMedia ?? []).map(({ label, profile, relMe }) =>
    relMe ? { link: profile, rel: "me", title: label } : { link: profile, title: label },
  );

/** The raw home global (cached for a minute); fetchHome maps it. */
export const fetchHomeGlobal = home;

interface AnkiContent {
  audiences: { text: string; who: string }[];
  faqs: { a: string; q: string }[];
  fullFeatures: string[];
  image: { height: number; url: string; width: number } | undefined;
  liteFeatures: string[];
  texts: Record<AnkiTextKey, string>;
}

/**
 * Texts and image of /anki, the SPEC default for every empty field. `{liteWords}`, `{totalWords}`, `{missingWords}` and
 * `{price}` become the given values; without a price a text that names it is replaced by its `…NoPrice` twin or the
 * default, and a feature or FAQ row that names it is dropped.
 */
export const fetchAnkiContent = async (values: {
  liteWords: string;
  missingWords: string;
  price: string | undefined;
  totalWords: string;
}): Promise<AnkiContent> => {
  const data = await anki();
  const fill = (text: string) =>
    text.replaceAll(
      /\{(liteWords|missingWords|price|totalWords)\}/g,
      (_, key: keyof typeof values) => values[key] ?? "",
    );
  const keys = Object.keys(ANKI_TEXTS) as AnkiTextKey[];
  const raw = Object.fromEntries(
    keys.map((key) => [key, data[key]?.trim() || ANKI_TEXTS[key]]),
  ) as Record<AnkiTextKey, string>;
  // Without a price no text may name it: filling would leave a broken sentence.
  const lacksPrice = (text: string) => !values.price && text.includes("{price}");
  const pick = (key: AnkiTextKey) => {
    if (!lacksPrice(raw[key])) return raw[key];
    const twin = `${key}NoPrice` as AnkiTextKey;
    console.warn(`[anki] no price, replacing "${key}"`);
    return [raw[twin], ANKI_TEXTS[twin], ANKI_TEXTS[key]].find((t) => t && !lacksPrice(t)) ?? "";
  };
  const texts = Object.fromEntries(keys.map((key) => [key, fill(pick(key))])) as Record<
    AnkiTextKey,
    string
  >;

  const rows = <T>(stored: T[] | null | undefined, fallback: T[]) =>
    stored?.length ? stored : fallback;
  const media = data.image;
  const image = sizedImage(media);
  if (media && !image) console.warn("[anki] image set but unusable (no URL or dimensions)");
  const features = (list: { text: string }[]) =>
    list.filter(({ text }) => !lacksPrice(text)).map(({ text }) => fill(text));

  return {
    audiences: rows(data.audiences, ANKI_AUDIENCES).map(({ text, who }) => ({ text, who })),
    faqs: rows(data.faqs, ANKI_FAQS)
      .filter(({ answer, question }) => !lacksPrice(`${question} ${answer}`))
      .map(({ answer, question }) => ({ a: fill(answer), q: fill(question) })),
    fullFeatures: features(rows(data.fullFeatures, ANKI_FULL_FEATURES)),
    image,
    liteFeatures: features(rows(data.liteFeatures, ANKI_LITE_FEATURES)),
    texts,
  };
};

/** The word page global (cached for a minute): the weekly story question. */
export const fetchWordPageGlobal = wordPage;
