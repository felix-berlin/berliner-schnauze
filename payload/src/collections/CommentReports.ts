import type { CollectionConfig } from "payload";

import { COMMENT_REPORT_REASON_MAX } from "bs-shared/submissionLimits";

import { authenticatedOnly } from "../access";
import { mailReport, recountAfterChange } from "../hooks/commentCounts";

/** One report per visitor cookie and comment; the count lives on the comment. */
export const CommentReports: CollectionConfig = {
  slug: "comment-reports",
  access: authenticatedOnly,
  admin: { group: "Community", defaultColumns: ["comment", "reason", "createdAt"] },
  indexes: [{ fields: ["comment", "visitor"], unique: true }],
  hooks: { afterChange: [recountAfterChange, mailReport] },
  fields: [
    { name: "comment", type: "relationship", relationTo: "comments", required: true },
    { name: "visitor", type: "text", required: true },
    { name: "reason", type: "text", maxLength: COMMENT_REPORT_REASON_MAX },
  ],
};
