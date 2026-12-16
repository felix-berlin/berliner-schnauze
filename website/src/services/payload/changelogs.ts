import type { Changelog, Media } from "payload-app";

import { type HeroMedia, screenshotSrc, splitChangelogNodes, cleanTitle } from "@lib/changelog.ts";
import { ttl } from "@services/cache.ts";
import { getPayloadClient, mediaUrl, siteDocs } from "@services/payload.ts";
import { type DefaultTypedEditorState, escapeHtml, lexicalToHtml } from "payload-app/lexical-html";

/** A user changelog as the site renders it; `slug` is the version, so the preview helpers can match it. */
export type SiteChangelog = {
  description: string | null;
  /** SPEC F2: the uploaded title image; the page shows it on a major version only. */
  heroImage?: HeroMedia;
  /** The text below the lede, without the rules and without the technical section. */
  html: string;
  id: number;
  /** SPEC C „Vorspann“: the text before the first rule. */
  lede: string;
  // TODO(changelog): SPEC G.3 open: affected pages as a new field or pulled from the text. No source yet.
  pages?: { href: string; text: string }[];
  releaseDate: string;
  slug: string;
  /** SPEC C „Verbesserungen im Hintergrund“: its list as html and the number of points; null without one. */
  tech: { count: number; html: string } | null;
  title: string;
  version: string;
};

type Node = DefaultTypedEditorState["root"]["children"][number];

/** SPEC C „Screenshots“: an uploaded image as a figure, Imagor fit-in at 1280px (2x the 640px text), never cropped. */
const screenshot = ({ node }: { node: unknown }): string => {
  const media = (node as { value?: unknown }).value as Media | number | undefined;
  const url = mediaUrl(media);
  if (!url || typeof media !== "object") {
    console.warn("[changelogs] upload node without populated media", { value: media });
    return "";
  }
  // TODO(changelog): SPEC G.6 open: whether a click on a screenshot enlarges it. Not built.
  const caption = media.caption ? `<figcaption>${escapeHtml(media.caption)}</figcaption>` : "";
  return `<figure class="shot"><img src="${escapeHtml(screenshotSrc(url, 1280))}" alt="${escapeHtml(media.alt ?? "")}" width="640" loading="lazy" decoding="async">${caption}</figure>`;
};

const toHtml = (state: DefaultTypedEditorState, children: Node[]) =>
  children.length === 0
    ? ""
    : lexicalToHtml({ root: { ...state.root, children } }, { converters: { upload: screenshot } });

/** Stored content split as the version page shows it (SPEC C). */
const toParts = (content: Changelog["content"] | undefined) => {
  const state = content as DefaultTypedEditorState | null | undefined;
  if (!state?.root?.children) return { html: "", lede: "", tech: null };
  const { body, lede, tech } = splitChangelogNodes(state.root.children);
  return {
    html: toHtml(state, body),
    lede: toHtml(state, lede),
    tech: tech && { count: tech.count, html: toHtml(state, tech.nodes) },
  };
};

/** The populated title image with its focal point; none without a populated upload. */
const hero = (media: Changelog["heroImage"]): Pick<SiteChangelog, "heroImage"> => {
  const url = mediaUrl(media);
  return url && typeof media === "object" && media
    ? { heroImage: { alt: media.alt ?? "", focalX: media.focalX, focalY: media.focalY, url } }
    : {};
};

/** A draft may lack its required fields (strictDraftTypes). */
type StoredChangelog = Partial<Changelog> & Pick<Changelog, "id">;

/** A stored changelog as a SiteChangelog, or undefined when it lacks its version, title or date (a draft may). */
const toSiteChangelog = ({
  content,
  description,
  heroImage,
  id,
  releaseDate,
  title,
  version,
}: StoredChangelog): SiteChangelog | undefined => {
  if (!version || !title || !releaseDate) return undefined;
  return {
    ...hero(heroImage),
    description: description ?? null,
    id,
    ...toParts(content),
    releaseDate: releaseDate.slice(0, 10),
    slug: version,
    title: cleanTitle(title),
    version,
  };
};

/** Newest version first, numerically (6.10.0 before 6.9.0). */
const byVersionDesc = (a: SiteChangelog, b: SiteChangelog) =>
  b.version.localeCompare(a.version, undefined, { numeric: true });

const loadChangelogs = async (): Promise<SiteChangelog[]> => {
  const { docs } = await (
    await getPayloadClient()
  ).find({ collection: "changelogs", depth: 1, pagination: false, ...siteDocs() });
  return docs.flatMap((doc) => toSiteChangelog(doc) ?? []).sort(byVersionDesc);
};

/** The latest version of a changelog, draft included, for the editor's preview (never cached). */
export const fetchDraftChangelog = async (id: number): Promise<SiteChangelog | undefined> => {
  const doc = await (
    await getPayloadClient()
  ).findByID({ collection: "changelogs", depth: 1, disableErrors: true, draft: true, id });
  return doc ? toSiteChangelog(doc) : undefined;
};

/** All published changelogs; a Payload error throws (no empty list in the cache). */
export const fetchAllChangelogs = ttl(60_000, loadChangelogs);
