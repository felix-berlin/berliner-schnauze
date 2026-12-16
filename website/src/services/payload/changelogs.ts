import type { Changelog } from "payload-app";

import { ttl } from "@services/cache.ts";
import { getPayloadClient, siteDocs } from "@services/payload.ts";
import { type DefaultTypedEditorState, lexicalToHtml } from "payload-app/lexical-html";

/** A user changelog as the site renders it; `slug` is the version, so the preview helpers can match it. */
export type SiteChangelog = {
  description: string | null;
  html: string;
  id: number;
  releaseDate: string;
  slug: string;
  title: string;
  version: string;
};

/** A draft may lack its required fields (strictDraftTypes). */
type StoredChangelog = Partial<Changelog> & Pick<Changelog, "id">;

/** A stored changelog as a SiteChangelog, or undefined when it lacks its version, title or date (a draft may). */
const toSiteChangelog = ({
  content,
  description,
  id,
  releaseDate,
  title,
  version,
}: StoredChangelog): SiteChangelog | undefined => {
  if (!version || !title || !releaseDate) return undefined;
  return {
    description: description ?? null,
    html: content ? lexicalToHtml(content as DefaultTypedEditorState) : "",
    id,
    releaseDate: releaseDate.slice(0, 10),
    slug: version,
    title,
    version,
  };
};

/** Newest version first, numerically (6.10.0 before 6.9.0). */
const byVersionDesc = (a: SiteChangelog, b: SiteChangelog) =>
  b.version.localeCompare(a.version, undefined, { numeric: true });

const loadChangelogs = async (): Promise<SiteChangelog[]> => {
  const { docs } = await (
    await getPayloadClient()
  ).find({ collection: "changelogs", depth: 0, pagination: false, ...siteDocs() });
  return docs.flatMap((doc) => toSiteChangelog(doc) ?? []).sort(byVersionDesc);
};

/** The latest version of a changelog, draft included, for the editor's preview (never cached). */
export const fetchDraftChangelog = async (id: number): Promise<SiteChangelog | undefined> => {
  const doc = await (
    await getPayloadClient()
  ).findByID({ collection: "changelogs", depth: 0, disableErrors: true, draft: true, id });
  return doc ? toSiteChangelog(doc) : undefined;
};

/** All published changelogs; a Payload error throws (no empty list in the cache). */
export const fetchAllChangelogs = ttl(60_000, loadChangelogs);
