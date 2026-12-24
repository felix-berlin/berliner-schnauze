// Jeschichten, replies, votes and reports on them: the forms and /api/stories, /api/comments, /api/comment-*.
import * as z from "zod/mini";

import { rowId } from "./rowId";
import * as limits from "./submissionLimits";
import { visible, visibleLine } from "./visibleText";
import "./zodSetup";

// TODO(v23): G6 the length of a reply (500) is a proposal; stories and replies share the limit for now.
export const storyText = z.pipe(
  visible,
  z
    .string()
    .check(
      z.minLength(limits.COMMENT_MIN, "Bisken mehr musste schon schreiben."),
      z.maxLength(limits.STORY_TEXT_MAX, limits.TOO_LONG),
    ),
);

export const storyName = z._default(
  z.pipe(visibleLine, z.string().check(z.maxLength(limits.SUBMISSION_NAME_MAX, limits.TOO_LONG))),
  "",
);

export const voteSchema = z.object({
  commentId: rowId,
  value: z.union([z.literal(1), z.literal(-1), z.literal(0)]),
});

export const commentReportSchema = z.object({
  commentId: rowId,
  reason: z._default(
    z.string().check(z.trim(), z.maxLength(limits.COMMENT_REPORT_REASON_MAX, limits.TOO_LONG)),
    "",
  ),
});

export const replyCreateSchema = z.object({ name: storyName, parentId: rowId, text: storyText });

export const commentEditSchema = z.object({
  editKey: z.string().check(z.minLength(32), z.maxLength(64)),
  text: storyText,
});
