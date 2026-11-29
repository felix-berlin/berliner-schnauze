import { useAiAvailability } from "@composables/useAiAvailability";
import { reportError } from "@utils/reportError.ts";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent } from "vue";

const mocks = vi.hoisted(() => ({ detectAvailability: vi.fn() }));

vi.mock("@lib/search/semantic", () => ({ detectAvailability: mocks.detectAvailability }));
vi.mock("@utils/reportError.ts", () => ({ reportError: vi.fn() }));

const mounted: { unmount: () => void }[] = [];
/** Mounts a host, so `onMounted` and the pageshow listener are live; unmounted in afterEach. */
function setup(options?: Parameters<typeof useAiAvailability>[0]) {
  let api!: ReturnType<typeof useAiAvailability>;
  const w = mount(
    defineComponent({
      setup() {
        api = useAiAvailability(options);
        return () => null;
      },
    }),
  );
  mounted.push(w);
  return api;
}
const pageshow = (persisted: boolean) =>
  window.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));
const deferred = <T>() => Promise.withResolvers<T>();
/** Reported errors are counted by identity: the reportError mock is shared between tests. */
const reportedWith = (error: unknown) =>
  vi.mocked(reportError).mock.calls.filter(([e]) => e === error);

beforeEach(() => {
  mocks.detectAvailability.mockReset();
  vi.mocked(reportError).mockClear();
  vi.stubGlobal("LanguageModel", {});
});
afterEach(() => {
  mounted.splice(0).forEach((w) => w.unmount());
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useAiAvailability", () => {
  it("probes on mount and stores the availability; unavailable clears it", async () => {
    mocks.detectAvailability.mockResolvedValue("downloadable");
    const { ai, detect } = setup();
    await vi.waitFor(() => expect(ai.value).toBe("downloadable"));

    mocks.detectAvailability.mockResolvedValue("unavailable");
    await detect();
    expect(ai.value).toBeUndefined();
  });

  it("does not probe, and imports nothing, without LanguageModel", async () => {
    vi.unstubAllGlobals();
    const { ai, detect } = setup();
    await detect();
    await flushPromises();
    expect(mocks.detectAvailability).not.toHaveBeenCalled();
    expect(ai.value).toBeUndefined();
  });

  it("calls onAvailable only for a model that is available", async () => {
    const onAvailable = vi.fn();
    mocks.detectAvailability.mockResolvedValue("downloadable");
    const { detect } = setup({ onAvailable });
    await vi.waitFor(() => expect(mocks.detectAvailability).toHaveBeenCalledTimes(1));
    await flushPromises();
    expect(onAvailable).not.toHaveBeenCalled();

    mocks.detectAvailability.mockResolvedValue("available");
    await detect();
    expect(onAvailable).toHaveBeenCalledTimes(1);
  });

  it("reports a failing probe only online and keeps the last known state", async () => {
    mocks.detectAvailability.mockResolvedValue("available");
    const { ai, detect } = setup();
    await vi.waitFor(() => expect(ai.value).toBe("available"));

    const error = new Error("probe broke");
    mocks.detectAvailability.mockRejectedValue(error);
    const online = vi.spyOn(navigator, "onLine", "get");
    online.mockReturnValue(false);
    await detect();
    expect(reportedWith(error)).toHaveLength(0);

    online.mockReturnValue(true);
    await detect();
    expect(reportedWith(error)).toHaveLength(1);
    expect(ai.value).toBe("available");
  });

  it("probes again on pageshow from the bfcache, not on a plain pageshow", async () => {
    mocks.detectAvailability.mockResolvedValue("downloadable");
    const { ai } = setup();
    await vi.waitFor(() => expect(ai.value).toBe("downloadable"));
    const calls = mocks.detectAvailability.mock.calls.length;

    pageshow(false);
    await flushPromises();
    expect(mocks.detectAvailability).toHaveBeenCalledTimes(calls);

    mocks.detectAvailability.mockResolvedValue("available");
    pageshow(true);
    await vi.waitFor(() => expect(ai.value).toBe("available"));
    expect(mocks.detectAvailability).toHaveBeenCalledTimes(calls + 1);
  });

  describe("racing probes", () => {
    /** The mount probe answers slowly, a second one answers at once. Returns the state after the slow one lands. */
    async function race(guard: boolean) {
      const slow = deferred<string>();
      mocks.detectAvailability.mockImplementationOnce(() => slow.promise);
      mocks.detectAvailability.mockResolvedValue("available");
      const { ai, detect } = setup({ guard });
      await vi.waitFor(() => expect(mocks.detectAvailability).toHaveBeenCalledTimes(1));
      await detect();
      expect(ai.value).toBe("available");
      slow.resolve("downloadable"); // the older probe answers last
      await flushPromises();
      return ai.value;
    }

    it("with guard the newest probe wins", async () => {
      expect(await race(true)).toBe("available");
    });

    it("without guard every probe writes its result", async () => {
      expect(await race(false)).toBe("downloadable");
    });
  });
});
