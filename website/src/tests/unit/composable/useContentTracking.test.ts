import { useContentTracking } from "@composables/useContentTracking";
import { trackContentImpressionsWithinNode } from "@utils/analytics";
import { expect, it, vi } from "vitest";
import { ref } from "vue";

type Notify = (entries: Pick<IntersectionObserverEntry, "isIntersecting">[]) => void;

const observer = vi.hoisted(() => ({ notify: vi.fn<Notify>(), stop: vi.fn() }));

vi.mock("@utils/analytics", () => ({ trackContentImpressionsWithinNode: vi.fn() }));
vi.mock("@vueuse/core", () => ({
  useIntersectionObserver: (_target: unknown, notify: Notify) => {
    observer.notify.mockImplementation(notify);
    return { stop: observer.stop };
  },
}));

it("tracks only when an intersection entry reports a visible element", () => {
  const element = document.createElement("div");
  const target = ref<HTMLElement | null>(null);
  useContentTracking(target);

  observer.notify([{ isIntersecting: true }]);
  target.value = element;
  observer.notify([]);
  observer.notify([{ isIntersecting: false }]);
  expect(trackContentImpressionsWithinNode).not.toHaveBeenCalled();
  expect(observer.stop).not.toHaveBeenCalled();

  observer.notify([{ isIntersecting: true }]);
  expect(trackContentImpressionsWithinNode).toHaveBeenCalledExactlyOnceWith(element);
  expect(observer.stop).toHaveBeenCalledOnce();
});
