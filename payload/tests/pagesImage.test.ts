import { describe, expect, it } from "vitest";

import { Pages } from "../src/collections/Pages";

describe("pages.image", () => {
  it("is offered on the imprint only", () => {
    const image = Pages.fields.find((field) => "name" in field && field.name === "image");
    const condition = image?.admin?.condition as unknown as (data: { slug: string }) => boolean;
    expect([condition({ slug: "impressum" }), condition({ slug: "datenschutz" })]).toEqual([
      true,
      false,
    ]);
  });
});
