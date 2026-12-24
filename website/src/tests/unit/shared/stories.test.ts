import { commentEditSchema, replyCreateSchema } from "bs-shared/stories";
import { visibleLine } from "bs-shared/visibleText";
import { describe, expect, it } from "vitest";

describe("story schemas", () => {
  it("drops format characters and counts what is left", () => {
    expect(
      replyCreateSchema.safeParse({ parentId: 1, text: "ab\u200B\u200B\u200Bcd" }).success,
    ).toBe(false);
    expect(replyCreateSchema.parse({ parentId: 1, text: "  Kenn ick  " })).toEqual({
      name: "",
      parentId: 1,
      text: "Kenn ick",
    });
  });

  it("puts a name on one line and refuses a short edit key", () => {
    expect(visibleLine.parse("Icke \n  Berlin")).toBe("Icke Berlin");
    expect(commentEditSchema.safeParse({ editKey: "k", text: "Kenn ick" }).success).toBe(false);
  });
});
