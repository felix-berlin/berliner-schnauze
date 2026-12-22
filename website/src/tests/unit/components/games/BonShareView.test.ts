import type { BonSharePayload } from "@utils/bonShare";

import BonShareView from "@components/games/BonShareView.vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

const samplePayload: BonSharePayload = {
  bestStreak: 5,
  correctAnswers: 8,
  date: "2026-06-23T10:00:00.000Z",
  playerName: "Berta",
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
    expect(wrapper.find("h1").text()).toBe("Dit Ergebnis is weg");
    expect(wrapper.text()).toContain("Der Link ist unvollständig oder wurde verändert.");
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
    expect(wrapper.find(".card").exists()).toBe(true);
    expect(wrapper.text()).toContain("120");
    expect(wrapper.text()).toContain("Berta");
  });

  it("says Jemand when the link has no name", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    const { decodeShareHash } = await import("@utils/bonShare");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);
    vi.mocked(decodeShareHash).mockReturnValueOnce({ ...samplePayload, playerName: undefined });

    const wrapper = mount(BonShareView);
    expect(wrapper.find("h1").text()).toBe("Jemand fordert dich raus");
  });

  it("shows no offensive name from the link", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    const { decodeShareHash } = await import("@utils/bonShare");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);
    vi.mocked(decodeShareHash).mockReturnValueOnce({ ...samplePayload, playerName: "H1tler" });

    const wrapper = mount(BonShareView);
    expect(wrapper.find("h1").text()).toBe("Jemand fordert dich raus");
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
      expect(wrapper.find("h1").text()).toBe("Jemand fordert dich raus");
      expect(wrapper.text()).not.toContain("izaN");
      expect(wrapper.text()).not.toContain("DfA");
      expect(wrapper.attributes("data-content-piece")).toBe("Spielergebnis");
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
    expect(wrapper.find("h1").text()).toBe(`${playerName} fordert dich raus`);
  });

  it("shows right answers, streak and the two ways on, without the name in the tracking", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);

    const wrapper = mount(BonShareView);
    expect(wrapper.find(".card").text()).toContain("8 von 10 richtig, beste Serie 5");
    expect(wrapper.find("a.c-button").attributes("href")).toBe("/games/berliner-oder-nicht#los");
    expect(wrapper.find("a.c-textlink").attributes("href")).toBe(
      "/games/berliner-oder-nicht/rangliste",
    );
    expect(wrapper.attributes("data-content-piece")).not.toContain("Berta");
  });

  it("renders formatted date", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" } as ReturnType<
      typeof useUrlSearchParams
    >);

    const wrapper = mount(BonShareView);
    expect(wrapper.find(".c-bon-share-view .date").text()).toBeTruthy();
  });

  it("leaves the date out when the link has none", async () => {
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
    expect(wrapper.find(".c-bon-share-view .date").exists()).toBe(false);
  });

  it("handles array r param by taking first value", async () => {
    const { useUrlSearchParams } = await import("@vueuse/core");
    vi.mocked(useUrlSearchParams).mockReturnValue({
      r: ["valid", "other"],
    } as unknown as ReturnType<typeof useUrlSearchParams>);

    const wrapper = mount(BonShareView);
    expect(wrapper.find(".card").exists()).toBe(true);
  });
});
