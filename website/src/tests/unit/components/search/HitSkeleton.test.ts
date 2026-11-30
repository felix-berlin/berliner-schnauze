import HitSkeleton from "@components/search/HitSkeleton.vue";
import { mount } from "@vue/test-utils";
import { expect, it } from "vitest";

it("HitSkeleton is a busy progressbar with five rows", () => {
  const w = mount(HitSkeleton);
  expect(w.attributes("role")).toBe("progressbar");
  expect(w.attributes("aria-busy")).toBe("true");
  expect(w.findAll(".row")).toHaveLength(5);
});
