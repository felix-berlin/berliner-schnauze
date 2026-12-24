import { feedbackPatchSchema } from "@utils/wordFeedbackSchema.ts";
import { wordPulseSchema } from "@utils/wordPulseSchema.ts";
import { rowId } from "bs-shared/rowId";
import { replyCreateSchema } from "bs-shared/stories";
import { describe, expect, it } from "vitest";

describe("rowId", () => {
  it("accepts what fits a Postgres integer and refuses the rest", () => {
    expect(rowId.safeParse(1).success).toBe(true);
    expect(rowId.safeParse(2_147_483_647).success).toBe(true);
    for (const bad of [2_147_483_648, 0, -1, 1.5, "1", null])
      expect(rowId.safeParse(bad).success).toBe(false);
  });

  it("guards the ids of the public routes, so a too large one is a 400 and not a failed query", () => {
    const big = 3_000_000_000;
    expect(feedbackPatchSchema.safeParse({ reaction: "like", word: big }).success).toBe(false);
    expect(feedbackPatchSchema.safeParse({ reaction: "like", word: 7 }).success).toBe(true);
    expect(wordPulseSchema.safeParse({ kind: "view", word: big }).success).toBe(false);
    const reply = { name: "Icke", text: "Dit is jut jesacht." };
    expect(replyCreateSchema.safeParse({ ...reply, parentId: big }).success).toBe(false);
    expect(replyCreateSchema.safeParse({ ...reply, parentId: 7 }).success).toBe(true);
  });
});
