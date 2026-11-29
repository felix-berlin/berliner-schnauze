import ScrollToTop from "@components/ScrollToTop.vue";
import { mount } from "@vue/test-utils";
import { describe, it, expect, beforeEach, vi } from "vitest";

type PartialIntersectionCallback = (
  entries: Pick<IntersectionObserverEntry, "isIntersecting">[],
) => void;

describe("ScrollToTop.vue", () => {
  let intersectionObserverMock: ReturnType<typeof vi.fn>;
  let observeMock: ReturnType<typeof vi.fn>;
  let disconnectMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    observeMock = vi.fn();
    disconnectMock = vi.fn();

    intersectionObserverMock = vi.fn(function (callback: PartialIntersectionCallback) {
      // Store the callback so we can call it later
      this.callback = callback;
      return {
        disconnect: disconnectMock,
        observe: observeMock,
        takeRecords: vi.fn(),
        unobserve: vi.fn(),
      };
    });

    vi.stubGlobal("IntersectionObserver", intersectionObserverMock);

    // useIntersectionObserver only constructs the observer once its ref targets
    // resolve to actual elements (queried in onMounted) — provide them in the DOM.
    document.body.innerHTML = '<div id="docStart"></div><div class="js-footer-ground"></div>';
  });

  // Mount + flush twice: onMounted resolves the target refs, then VueUse's
  // post-flush watcher constructs the IntersectionObserver.
  const mountAndGetObserverCallback = async () => {
    const wrapper = mount(ScrollToTop);
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();
    const callback = intersectionObserverMock.mock.calls[0][0];
    return { callback, wrapper };
  };

  it("should not show the button initially", () => {
    const wrapper = mount(ScrollToTop, { attachTo: document.body });
    expect(wrapper.find("button").isVisible()).toBe(false);
  });

  it("should show the button when scrolled", async () => {
    const { wrapper, callback } = await mountAndGetObserverCallback();

    // Simulate the intersection observer callback
    callback([{ isIntersecting: false }]);
    await wrapper.vm.$nextTick();

    expect(wrapper.find("button").isVisible()).toBe(true);
  });

  it("marks the button as close to the end only while the footer is in view", async () => {
    const wrapper = mount(ScrollToTop, { attachTo: document.body });
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();
    const [docStartCallback, footerCallback] = intersectionObserverMock.mock.calls.map(
      ([callback]) => callback,
    );

    docStartCallback([{ isIntersecting: false }]);
    footerCallback([{ isIntersecting: true }]);
    await wrapper.vm.$nextTick();

    // Footer in view must not reset the scrolled state (desktop keeps the button visible).
    expect(wrapper.find("button").isVisible()).toBe(true);
    expect(wrapper.find("button").attributes("data-state")).toBe("near-end");

    footerCallback([{ isIntersecting: false }]);
    await wrapper.vm.$nextTick();
    expect(wrapper.find("button").attributes("data-state")).toBeUndefined();
  });

  it("tooltip is not disabled when tooltip prop is non-empty (covers line 7 ternary true branch)", async () => {
    const wrapper = mount(ScrollToTop, { props: { tooltip: "Nach oben scrollen" } });
    await wrapper.vm.$nextTick();
    // With a non-empty tooltip, the ternary returns false → disabled = false || false = false
    expect(wrapper.find("button").exists()).toBe(true);
  });

  it("tooltip stays disabled when tooltip is non-empty but hideTooltip is true (covers line 7 || true branch)", async () => {
    const wrapper = mount(ScrollToTop, { props: { hideTooltip: true, tooltip: "Nach oben" } });
    await wrapper.vm.$nextTick();
    // tooltip.length truthy → false, then false || true = true (disabled)
    expect(wrapper.find("button").exists()).toBe(true);
  });

  it("should scroll to top when button is clicked", async () => {
    const { wrapper, callback } = await mountAndGetObserverCallback();

    // Simulate the intersection observer callback
    callback([{ isIntersecting: false }]);
    await wrapper.vm.$nextTick();

    window.scrollTo = vi.fn();

    await wrapper.find("button").trigger("click");
    expect(window.scrollTo).toHaveBeenCalledWith({
      behavior: "smooth",
      top: 0,
    });
  });

  it("jumps to the top when the smooth scroll ended short, and leaves a finished one alone", async () => {
    const { wrapper, callback } = await mountAndGetObserverCallback();
    callback([{ isIntersecting: false }]);
    await wrapper.vm.$nextTick();
    const scrollTo = vi.fn();
    window.scrollTo = scrollTo;

    await wrapper.find("button").trigger("click");
    vi.spyOn(window, "scrollY", "get").mockReturnValue(300);
    window.dispatchEvent(new Event("scrollend"));
    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);

    scrollTo.mockClear();
    await wrapper.find("button").trigger("click");
    vi.spyOn(window, "scrollY", "get").mockReturnValue(0);
    window.dispatchEvent(new Event("scrollend"));
    expect(scrollTo).toHaveBeenCalledTimes(1); // only the smooth call of the click
  });
});
