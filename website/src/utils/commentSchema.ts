import { visible, visibleLine } from "@utils/visibleText.ts";
import { COMMENT_MIN } from "payload-app/comments";
import {
  COMMENT_REPORT_REASON_MAX,
  STORY_TEXT_MAX,
  SUBMISSION_NAME_MAX,
  TOO_LONG,
} from "payload-app/submission-limits";
import { z } from "zod";

const id = z.number().int().positive();

export const voteSchema = z.object({
  commentId: id,
  value: z.union([z.literal(1), z.literal(-1), z.literal(0)]),
});

export const reportSchema = z.object({
  commentId: id,
  reason: z.string().trim().max(COMMENT_REPORT_REASON_MAX, TOO_LONG).default(""),
});

// TODO(v23): G6 the length of a reply (500) is a proposal; stories and replies share the limit for now.
export const storyText = visible.pipe(
  z.string().min(COMMENT_MIN, "Bisken mehr musste schon schreiben.").max(STORY_TEXT_MAX, TOO_LONG),
);

export const replyCreateSchema = z.object({
  name: visibleLine.pipe(z.string().max(SUBMISSION_NAME_MAX, TOO_LONG)).default(""),
  parentId: id,
  text: storyText,
});

export const commentEditSchema = z.object({ editKey: z.string().min(32).max(64), text: storyText });
