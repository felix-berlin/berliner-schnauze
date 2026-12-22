import type { CollectionConfig } from "payload";

import { draftsAccess } from "../access";
import { identityFields } from "../fields/identity";
import { liveLinkField } from "../fields/liveLink";
import { mcpDraftOnly, mcpUpdateDraftOnly } from "../hooks/mcpDraftOnly";

export const Pages: CollectionConfig = {
  slug: "pages",
  access: draftsAccess,
  // Legal pages (Impressum, Datenschutz): drafts so a change can be reviewed before it goes live; history kept.
  versions: { drafts: true, maxPerDoc: 50 },
  hooks: { beforeOperation: [mcpUpdateDraftOnly], beforeChange: [mcpDraftOnly] },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "updatedAt"],
    group: "Inhalt",
    listSearchableFields: ["title", "slug"],
  },
  trash: true,
  fields: [
    { name: "title", type: "text", required: true },
    { name: "content", type: "richText" },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      admin: {
        condition: (data) => data?.slug === "impressum",
        description: "Nur Impressum: Bild neben dem Text. Ohne Bild bleibt die Spalte weg.",
      },
    },
    ...identityFields,
    liveLinkField,
  ],
};
