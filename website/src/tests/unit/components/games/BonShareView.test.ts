import type { BonSharePayload } from "@utils/bonShare";

import BonShareView from "@components/games/BonShareView.vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

const samplePayload: BonSharePayload = {
  bestStreak: 5,
  correctAnswers: 8,
  date: "2026-06-23T10:00:00.000Z",
  playerName: "Felix",
  score: 120,
  totalAnswered: 10,
};

vi.mock("@vueuse/core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@vueuse/core")>();
  return {
    ...actual,
    useUrlSearchParams: vi.fn(() => ({ r: null })),
  };
});

vi.mock("@utils/bonShare", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@utils/bonShare")>()),
  decodeShareHash: vi.fn((hash: string) => {
    if (hash === "valid") return samplePayload;
    return null;
  }),
}));

describe("BonShareView.vue", () => {
  it("shows error state when no r param", () => {
    const wrapper = mount(BonShareView);
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(wrapper.text()).toContain("Kein gültiges Ergebnis");
  });

  it("shows the error state without decoding when r has no values", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    const { decodeShareHash } = await import("@utils/bonShare");
    vi.mocked(useUrlSearchParams).mockReturnValueOnce({ r: [] });
    vi.mocked(decodeShareHash).mockClear();

    const wrapper = mount(BonShareView);

    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(decodeShareHash).not.toHaveBeenCalled();
  });

  it("shows player result when valid hash is present", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);

    const wrapper = mount(BonShareView);
    expect(wrapper.find("dl").exists()).toBe(true);
    expect(wrapper.text()).toContain("120");
    expect(wrapper.text()).toContain("Felix");
  });

  it("shows Spielergebnis title without player name when playerName missing", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    const { decodeShareHash } = await import("@utils/bonShare");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);
    vi.mocked(decodeShareHash).mockReturnValueOnce({ ...samplePayload, playerName: undefined });

    const wrapper = mount(BonShareView);
    expect(wrapper.find("h1").text()).toBe("Spielergebnis");
  });

  it("shows no offensive name from the link", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    const { decodeShareHash } = await import("@utils/bonShare");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);
    vi.mocked(decodeShareHash).mockReturnValueOnce({ ...samplePayload, playerName: "H1tler" });

    const wrapper = mount(BonShareView);
    expect(wrapper.find("h1").text()).toBe("Spielergebnis");
    expect(wrapper.text()).not.toContain("H1tler");
  });

  // The app strips format characters on rename and finish, so a name that still holds them is hand-made.
  it.each(["‮izaN", "⁧izaN⁩", "‮DfA"])(
    "shows no name with bidi controls from the link (%j)",
    async (playerName) => {
      const { useUrlSearchParams } = await import("@vueuse/core");
      const { decodeShareHash } = await import("@utils/bonShare");
      vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
        typeof useUrlSearchParams
      >);
      vi.mocked(decodeShareHash).mockReturnValueOnce({ ...samplePayload, playerName });

      const wrapper = mount(BonShareView);
      expect(wrapper.find("h1").text()).toBe("Spielergebnis");
      expect(wrapper.text()).not.toContain("izaN");
      expect(wrapper.text()).not.toContain("DfA");
      expect(wrapper.attributes("data-content-piece")).toBe("Score 120");
    },
  );

  it("keeps a name with an emoji ZWJ sequence", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    const { decodeShareHash } = await import("@utils/bonShare");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);
    const playerName = "👨‍👩‍👧 Kalle";
    vi.mocked(decodeShareHash).mockReturnValueOnce({ ...samplePayload, playerName });

    const wrapper = mount(BonShareView);
    expect(wrapper.find("h1").text()).toBe(`${playerName}s Spielergebnis`);
  });

  it("computes accuracy percent correctly", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);

    const wrapper = mount(BonShareView);
    expect(wrapper.text()).toContain("80%");
  });

  it("shows zero accuracy when totalAnswered is 0", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    const { decodeShareHash } = await import("@utils/bonShare");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);
    vi.mocked(decodeShareHash).mockReturnValueOnce({
      ...samplePayload,
      correctAnswers: 0,
      totalAnswered: 0,
    });

    const wrapper = mount(BonShareView);
    expect(wrapper.text()).toContain("0%");
  });

  it("renders formatted date", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);

    const wrapper = mount(BonShareView);
    expect(wrapper.find(".c-bon-share-view .date").text()).toBeTruthy();
  });

  it("formattedDate returns empty string when date is missing (covers line 62 early return)", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    const { decodeShareHash } = await import("@utils/bonShare");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);
    vi.mocked(decodeShareHash).mockReturnValueOnce({
      ...samplePayload,
      date: undefined as unknown as string,
    });

    const wrapper = mount(BonShareView);
    expect(wrapper.find(".c-bon-share-view .date").text()).toBe("");
  });

  it("handles array r param by taking first value", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    vi.mocked(useUrlSearchParams).mockReturnValue({
      r: ["valid", "other"],
    } as unknown as ReturnType<typeof useUrlSearchParams>);

    const wrapper = mount(BonShareView);
    expect(wrapper.find("dl").exists()).toBe(true);
  });
});
