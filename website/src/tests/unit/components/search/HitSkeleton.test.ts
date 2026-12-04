import HitSkeleton from "@components/search/HitSkeleton.vue";
import { mount } from "@vue/test-utils";
import { expect, it, vi } from "vitest";

it("HitSkeleton is a busy scope with three rows and one status", async () => {
  vi.useFakeTimers();
  const w = mount(HitSkeleton);
  await vi.advanceTimersByTimeAsync(0);
  expect(w.attributes("aria-busy")).toBe("true");
  expect(w.findAll('[role="status"]')).toHaveLength(1);
  expect(w.findAll(".row")).toHaveLength(3);
  vi.useRealTimers();
});
