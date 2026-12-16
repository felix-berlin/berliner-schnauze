import { hitPositions, searchPatchEvents, useSearchTracking } from "@composables/useSearchTracking";
import { setMatomoSearch } from "@utils/analytics";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@utils/analytics", () => ({ setMatomoSearch: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("useSearchTracking", () => {
  it("tracks the last shown answer once after the pause, skips empty queries", async () => {
    vi.useFakeTimers();
    const track = useSearchTracking();
    track("qua", 4);
    track("quark", 2);
    track("", 0);
    await vi.advanceTimersByTimeAsync(1000);

    expect(setMatomoSearch).toHaveBeenCalledTimes(1);
    expect(setMatomoSearch).toHaveBeenCalledWith("quark", "Word Search", 2);
  });

  it("does not count a filter change on the same query, counts it again after clearing", async () => {
    vi.useFakeTimers();
    const track = useSearchTracking();
    track("quark", 2);
    await vi.advanceTimersByTimeAsync(1000);
    track("quark", 1); // filter changed, same query
    await vi.advanceTimersByTimeAsync(1000);
    expect(setMatomoSearch).toHaveBeenCalledTimes(1);

    track("", 0);
    track("quark", 2);
    await vi.advanceTimersByTimeAsync(1000);
    expect(setMatomoSearch).toHaveBeenCalledTimes(2);
  });
});

describe("searchPatchEvents", () => {
  it.each([
    [{ q: "kiez" }, []],
    [{ rhyme: "ick" }, [["Filter changed", "rhyme"]]],
    [{ starts: "sch" }, [["Filter changed", "starts"]]],
    [{ rhyme: undefined }, [["Filter changed", "rhyme:off"]]],
    [{ pos: ["Verb", "Nomen"] }, [["Filter changed", "pos:Verb,Nomen"]]],
    [{ pos: [] }, [["Filter changed", "pos:off"]]],
    [{ berolinismus: true }, [["Filter changed", "berolinismus:true"]]],
    [{ berolinismus: false }, [["Filter changed", "berolinismus:off"]]],
    [{ syllables: 2 }, [["Filter changed", "syllables:2"]]],
    [{ sort: "neu" }, [["Sort changed", "neu"]]],
    [{ sort: undefined }, [["Sort changed", "off"]]],
    [{ area: "Mitte", q: "x" }, [["Filter changed", "area:Mitte"]]],
  ] as const)("%o", (patch, events) => {
    expect(searchPatchEvents(patch as never)).toEqual(events);
  });
});

describe("hitPositions", () => {
  it("ranks hits from 1 and skips letter and divider rows", () => {
    const rows = [
      { kind: "letter" },
      { hit: { entry: { slug: "aasen" } }, kind: "hit" },
      { kind: "divider" },
      { hit: { entry: { slug: "bammel" } }, kind: "hit" },
    ];
    expect([...hitPositions(rows as never)]).toEqual([
      ["aasen", 1],
      ["bammel", 2],
    ]);
  });
});

describe("useSearchTracking category", () => {
  it("passes a custom category through", async () => {
    vi.useFakeTimers();
    useSearchTracking("Home Search")("kiez", 3);
    await vi.advanceTimersByTimeAsync(1000);
    expect(setMatomoSearch).toHaveBeenCalledWith("kiez", "Home Search", 3);
  });
});
