import type { CollectionConfig } from "payload";

import { draftsAccess } from "../access";
import { identityFields } from "../fields/identity";
import { mcpDraftOnly, mcpUpdateDraftOnly } from "../hooks/mcpDraftOnly";

export const WordTypes: CollectionConfig = {
  slug: "word-types",
  access: draftsAccess,
  admin: { useAsTitle: "name", group: "Inhalt" },
  trash: true,
  versions: { drafts: true },
  hooks: { beforeOperation: [mcpUpdateDraftOnly], beforeChange: [mcpDraftOnly] },
  fields: [{ name: "name", type: "text", required: true }, ...identityFields],
};
