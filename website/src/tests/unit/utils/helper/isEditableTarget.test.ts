// @vitest-environment jsdom
import { isEditableTarget } from "@utils/helpers";
import { describe, expect, it } from "vitest";

const input = (type: string) => Object.assign(document.createElement("input"), { type });

describe("isEditableTarget", () => {
  it("is true where typing puts text", () => {
    expect(isEditableTarget(input("text"))).toBe(true);
    expect(isEditableTarget(input("search"))).toBe(true);
    expect(isEditableTarget(document.createElement("textarea"))).toBe(true);
  });

  it("is false for radios, checkboxes and non-fields, so shortcuts work from them", () => {
    expect(isEditableTarget(input("radio"))).toBe(false);
    expect(isEditableTarget(input("checkbox"))).toBe(false);
    expect(isEditableTarget(document.createElement("button"))).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });
});
