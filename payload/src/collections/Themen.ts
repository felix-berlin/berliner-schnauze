import type { CollectionConfig } from "payload";

import { draftsAccess } from "../access";
import { identityFields } from "../fields/identity";
import { liveLinkField } from "../fields/liveLink";
import { mcpDraftOnly, mcpUpdateDraftOnly } from "../hooks/mcpDraftOnly";

export const Themen: CollectionConfig = {
  slug: "themen",
  access: draftsAccess,
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug"],
    group: "Inhalt",
    listSearchableFields: ["name", "slug"],
  },
  trash: true,
  versions: { drafts: true },
  hooks: { beforeOperation: [mcpUpdateDraftOnly], beforeChange: [mcpDraftOnly] },
  fields: [
    { name: "name", type: "text", required: true },
    {
      name: "h1",
      label: "Überschrift (H1)",
      type: "text",
      admin: {
        description:
          "Überschrift der Themenseite, z. B. „Berliner Schimpfwörter & Beleidigungen“. Leer: der Name.",
      },
    },
    { name: "description", type: "textarea" },
    {
      name: "typischerSatz",
      label: "Typischer Satz",
      type: "text",
      admin: {
        description: "Ein Satz für die Sprechblase auf der Startseite. Leer: keine Sprechblase.",
      },
    },
    ...identityFields,
    liveLinkField,
  ],
};
