import type { CollectionConfig } from "payload";

import { APIError } from "payload";

import { draftsAccess } from "../access";
import { mcpDraftOnly, mcpUpdateDraftOnly } from "../hooks/mcpDraftOnly";
import { previewUrl } from "../lib/preview";

/** `x.y.z`, the release it describes; the site's URL is `/changelog/<version>`. */
export const CHANGELOG_VERSION = /^\d+\.\d+\.\d+$/;
export const VERSION_HINT = "Version im Format x.y.z ohne v, z. B. 6.10.0";
const isVersion = (value: unknown) => typeof value === "string" && CHANGELOG_VERSION.test(value);

/** User-facing release notes („Was ist neu?“); written by the user-changelog skill over MCP (lib/mcpChangelog.ts). */
export const Changelogs: CollectionConfig = {
  slug: "changelogs",
  access: draftsAccess,
  defaultSort: "-releaseDate",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "version", "releaseDate", "_status"],
    group: "Inhalt",
    listSearchableFields: ["title", "version"],
    preview: previewUrl("changelogs"),
  },
  trash: true,
  versions: { drafts: { schedulePublish: true } },
  hooks: {
    beforeOperation: [mcpUpdateDraftOnly],
    beforeChange: [mcpDraftOnly],
  },
  fields: [
    {
      name: "version",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { description: "Versionsnummer ohne v, z. B. 6.10.0" },
      validate: (value: unknown) => isVersion(value) || VERSION_HINT,
      hooks: {
        // Payload skips `validate` on draft saves (admin drafts, MCP updates): the URL and sitemap need the format always.
        beforeChange: [
          ({ value }) => {
            if (value != null && !isVersion(value)) throw new APIError(VERSION_HINT, 400);
            return value;
          },
        ],
      },
    },
    {
      name: "releaseDate",
      type: "date",
      required: true,
      admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" } },
    },
    { name: "title", type: "text", required: true },
    {
      name: "description",
      type: "textarea",
      admin: { description: "Ein Satz für die Übersicht /changelog" },
    },
    {
      // Was ist neu v1 (SPEC F2): shown and shared only for a major version (x.0.0).
      name: "heroImage",
      type: "upload",
      relationTo: "media",
      admin: {
        description:
          "Titelbild, nur bei Hauptversionen (x.0.0): 1731 × 908 px, Motiv in den mittleren 70 %, kein Text im Bild. Fokuspunkt und Alt-Text im Bild pflegen (Handy schneidet 4:3 zu; der Alt-Text geht an Screenreader und Vorschaukarten beim Teilen).",
      },
    },
    { name: "content", type: "richText" },
  ],
};
