import { hitPositions, searchPatchEvents, useSearchTracking } from "@composables/useSearchTracking";
import { setMatomoSearch } from "@utils/analytics";
import { afterEach, describe, expect, it, vi } from "vitest";
import { effectScope, type EffectScope } from "vue";

vi.mock("@utils/analytics", () => ({ setMatomoSearch: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("useSearchTracking", () => {
  it("counts an open search when the page is left, hidden or swapped, or the island unmounts", () => {
    vi.useFakeTimers();
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    const leave = [
      () => window.dispatchEvent(new Event("pagehide")),
      () => document.dispatchEvent(new Event("visibilitychange")),
      () => document.dispatchEvent(new Event("astro:before-swap")),
      (scope: EffectScope) => scope.stop(),
    ];
    for (const go of leave) {
      vi.mocked(setMatomoSearch).mockClear();
      const scope = effectScope();
      scope.run(() => useSearchTracking("Home Search")("kiez", 3));
      go(scope);
      expect(setMatomoSearch).toHaveBeenCalledExactlyOnceWith("kiez", "Home Search", 3);
      scope.stop();
    }
    hidden.mockRestore();
  });

  it("does not count when the visitor comes back to the tab", () => {
    vi.useFakeTimers();
    useSearchTracking()("kiez", 3);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(setMatomoSearch).not.toHaveBeenCalled();
  });

  it("uses the category Word Search by default", () => {
    vi.useFakeTimers();
    useSearchTracking()("quark", 2);
    vi.advanceTimersByTime(10_000);
    expect(setMatomoSearch).toHaveBeenCalledExactlyOnceWith("quark", "Word Search", 2);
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
