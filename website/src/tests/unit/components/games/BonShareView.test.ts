import type { BonSharePayload } from "@utils/bonShare";

import BonShareView from "@components/games/BonShareView.vue";
import { decodeShareHash } from "@utils/bonShare";
import { mount } from "@vue/test-utils";
import { useUrlSearchParams } from "@vueuse/core";
import { beforeEach, describe, expect, it, vi } from "vitest";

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

const mountShare = (over?: Partial<BonSharePayload>) => {
  if (over) vi.mocked(decodeShareHash).mockReturnValueOnce({ ...samplePayload, ...over });
  return mount(BonShareView);
};

describe("BonShareView.vue", () => {
  beforeEach(() => {
    vi.mocked(decodeShareHash).mockClear();
    vi.mocked(useUrlSearchParams).mockReturnValue({ r: "valid" });
  });

  it("shows error state when no r param", () => {
    vi.mocked(useUrlSearchParams).mockReturnValueOnce({});
    const wrapper = mountShare();
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(wrapper.find("h1").text()).toBe("Dit Ergebnis is weg");
    expect(wrapper.text()).toContain("Der Link ist unvollständig oder wurde verändert.");
  });

  it("shows the error state without decoding when r has no values", () => {
    vi.mocked(useUrlSearchParams).mockReturnValueOnce({ r: [] });

    const wrapper = mountShare();

    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(decodeShareHash).not.toHaveBeenCalled();
  });

  it("shows player result when valid hash is present", () => {
    const wrapper = mountShare();
    expect(wrapper.find(".card").exists()).toBe(true);
    expect(wrapper.text()).toContain("120");
    expect(wrapper.text()).toContain("Berta");
  });

  it("says Jemand when the link has no name", () => {
    const wrapper = mountShare({ playerName: undefined });
    expect(wrapper.find("h1").text()).toBe("Jemand fordert dich raus");
  });

  it("shows no offensive name from the link", () => {
    const wrapper = mountShare({ playerName: "H1tler" });
    expect(wrapper.find("h1").text()).toBe("Jemand fordert dich raus");
    expect(wrapper.text()).not.toContain("H1tler");
  });

  // The app strips format characters on rename and finish, so a name that still holds them is hand-made.
  it.each(["‮izaN", "⁧izaN⁩", "‮DfA"])(
    "shows no name with bidi controls from the link (%j)",
    (playerName) => {
      const wrapper = mountShare({ playerName });
      expect(wrapper.find("h1").text()).toBe("Jemand fordert dich raus");
      expect(wrapper.text()).not.toContain("izaN");
      expect(wrapper.text()).not.toContain("DfA");
      expect(wrapper.attributes("data-content-piece")).toBe("Spielergebnis");
    },
  );

  it("keeps a name with an emoji ZWJ sequence", () => {
    const playerName = "👨‍👩‍👧 Kalle";
    const wrapper = mountShare({ playerName });
    expect(wrapper.find("h1").text()).toBe(`${playerName} fordert dich raus`);
  });

  it("shows right answers, streak and the two ways on, without the name in the tracking", () => {
    const wrapper = mountShare();
    expect(wrapper.find(".card").text()).toContain("8 von 10 richtig, beste Serie 5");
    expect(wrapper.find("a.c-button").attributes("href")).toBe("/games/berliner-oder-nicht#los");
    expect(wrapper.find("a.c-textlink").attributes("href")).toBe(
      "/games/berliner-oder-nicht/rangliste",
    );
    expect(wrapper.attributes("data-content-piece")).not.toContain("Berta");
  });

  it("renders formatted date", () => {
    const wrapper = mountShare();
    expect(wrapper.find(".c-bon-share-view .date").text()).toBeTruthy();
  });

  it("leaves the date out when the link has none", () => {
    const wrapper = mountShare({ date: undefined });
    expect(wrapper.find(".c-bon-share-view .date").exists()).toBe(false);
  });

  it("handles array r param by taking first value", () => {
    vi.mocked(useUrlSearchParams).mockReturnValueOnce({ r: ["valid", "other"] });

    const wrapper = mountShare();
    expect(wrapper.find(".card").exists()).toBe(true);
  });
});
