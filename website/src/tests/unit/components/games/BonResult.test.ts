import type { RoundEntry } from "@composables/useBon";

import BonResult from "@components/games/BonResult.vue";
import { fetchLeaderboard } from "@services/bonLeaderboardApi";
import { buildShareUrl } from "@utils/bonShare";
import { enableAutoUnmount, flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@components/games/BonPlayerCode.vue", () => ({
  default: { props: ["mode"], template: "<section class='mock-code' :data-mode='mode' />" },
}));

vi.mock("@services/bonLeaderboardApi", () => ({ fetchLeaderboard: vi.fn() }));
vi.mock("@components/games/BonPlacement.vue", () => ({
  default: {
    name: "BonPlacement",
    props: ["around"],
    template: "<section class='mock-placement'>{{ around.length }}</section>",
  },
}));

vi.mock("@utils/bonShare", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@utils/bonShare")>()),
  buildShareUrl: vi.fn(() => "/games/berliner-oder-nicht/share?r=abc"),
}));

const entry = (over: Partial<RoundEntry>): RoundEntry => ({
  correct: true,
  isReal: true,
  multiplier: 1,
  points: 10,
  word: "Quatsch",
  ...over,
});

const history: RoundEntry[] = [
  entry({ slug: "quatsch", translation: "Unsinn", word: "Quatsch" }),
  entry({ category: "invented", correct: false, isReal: false, points: 0, word: "Flimmerkiste" }),
  entry({ category: "hochdeutsch", isReal: false, word: "Fernseher" }),
];

const props = {
  bestStreak: 3,
  endedEarly: false,
  history,
  playerName: "Berta",
  previousHighScore: 100,
  result: {
    bestStreak: 3,
    correctAnswers: 2,
    rank: 12,
    score: 150,
    totalAnswered: 3,
    totalPlayers: 400,
  },
  score: 150,
};

const mountResult = (over: Record<string, unknown> = {}) =>
  mount(BonResult, { attachTo: document.body, props: { ...props, ...over } });

enableAutoUnmount(afterEach);

describe("BonResult", () => {
  beforeEach(() => {
    vi.stubGlobal("navigator", { clipboard: undefined, share: undefined });
  });
  afterEach(() => vi.unstubAllGlobals());

  describe("head", () => {
    it("says how the score stands to the record", () => {
      const record = (over: Record<string, unknown>) => mountResult(over).find(".record");
      expect(record({}).text()).toBe("Neuer Rekord, vorher 100");
      expect(record({}).attributes("data-state")).toBe("new");
      expect(record({ previousHighScore: 0 }).text()).toBe("Dein erster Rekord");
      expect(record({ previousHighScore: 400 }).text()).toBe("Dein Rekord steht bei 400 Punkten");
      expect(record({ previousHighScore: 400 }).attributes("data-state")).toBeUndefined();
      expect(record({ endedEarly: true }).text()).toBe("Dein Rekord steht bei 100 Punkten");
      expect(record({ endedEarly: true, previousHighScore: 0 }).exists()).toBe(false);
    });

    it("shows the heading, points and facts", () => {
      const wrapper = mountResult();
      expect(wrapper.find("h1").text()).toBe("Aus die Maus!");
      expect(wrapper.get("[data-test=points]").text()).toBe("150");
      expect(wrapper.findAll("dl dd").map((d) => d.text())).toEqual(["2 von 3", "3"]);
    });

    it("focuses the heading so the result is announced", async () => {
      const wrapper = mountResult();
      await flushPromises();
      expect(document.activeElement).toBe(wrapper.find("h1").element);
    });
  });

  describe("name", () => {
    it("shows the editor with the name and tag", () => {
      expect(mountResult().find(".c-bon-name").text()).toContain("Du spielst als Berta");
      const nameless = mountResult({ playerName: "", tag: "K7QX" });
      expect(nameless.get(".c-bon-name input").attributes("placeholder")).toBe("Anonym #K7QX");
    });

    it("shows for a stored result without a rank, is missing when nothing was stored", () => {
      const wrapper = mountResult({ result: { ...props.result, rank: undefined } });
      expect(wrapper.find(".c-bon-name").exists()).toBe(true);
      expect(mountResult({ result: undefined }).find(".c-bon-name").exists()).toBe(false);
      expect(mountResult({ endedEarly: true }).find(".c-bon-name").exists()).toBe(false);
    });

    it("after saving, the editor shows the new name and the placement is fetched again", async () => {
      vi.mocked(fetchLeaderboard).mockResolvedValue({ entries: [], total: 0 });
      const wrapper = mountResult();
      await flushPromises();
      vi.mocked(fetchLeaderboard).mockClear();
      wrapper.findComponent({ name: "BonName" }).vm.$emit("saved", { name: "Kalle", tag: "K7QX" });
      // BonName stores the name before it emits; the parent passes it back down.
      await wrapper.setProps({ playerName: "Kalle" });
      await flushPromises();
      expect(wrapper.findComponent({ name: "BonName" }).props("name")).toBe("Kalle");
      expect(fetchLeaderboard).toHaveBeenCalledWith("week", 0, 0);
    });

    it("a late first placement reply does not win over the second", async () => {
      const mine = (name: string) => ({
        entries: [],
        me: { around: [{ isMe: true, name, rank: 12 }] },
        total: 400,
      });
      let late!: (v: unknown) => void;
      vi.mocked(fetchLeaderboard)
        .mockReturnValueOnce(new Promise((r) => (late = r)) as never)
        .mockResolvedValueOnce(mine("neu") as never);
      const wrapper = mountResult();
      const name = wrapper.findComponent({ name: "BonName" });
      name.vm.$emit("saved", { name: "alt" });
      name.vm.$emit("saved", { name: "neu" });
      await flushPromises();
      late(mine("alt"));
      await flushPromises();
      expect(wrapper.find(".mock-placement").exists()).toBe(true);
      expect(wrapper.findComponent({ name: "BonPlacement" }).props("around")[0].name).toBe("neu");
    });
  });

  describe("placement", () => {
    const around = [{ rank: 11 }, { isMe: true, rank: 12 }];

    it("shows the neighbours of the finish reply without asking the leaderboard", async () => {
      vi.mocked(fetchLeaderboard).mockClear();
      const wrapper = mountResult({ result: { ...props.result, around } as never });
      await flushPromises();
      expect(fetchLeaderboard).not.toHaveBeenCalled();
      expect(wrapper.find(".mock-placement").text()).toBe("2");
    });

    it("a retried save brings the neighbours later", async () => {
      const wrapper = mountResult({ result: undefined });
      expect(wrapper.find(".mock-placement").exists()).toBe(false);
      await wrapper.setProps({ result: { ...props.result, around } as never });
      expect(wrapper.find(".mock-placement").text()).toBe("2");
    });

    it("is missing without a rank, and does not ask", async () => {
      vi.mocked(fetchLeaderboard).mockClear();
      const wrapper = mountResult({ result: undefined });
      await flushPromises();
      expect(fetchLeaderboard).not.toHaveBeenCalled();
      expect(wrapper.find(".mock-placement").exists()).toBe(false);
    });

    it("is missing without an own row, and a failed refresh after a rename keeps it", async () => {
      expect(
        mountResult({ result: { ...props.result, around: [{ rank: 11 }] } as never })
          .find(".mock-placement")
          .exists(),
      ).toBe(false);
      vi.mocked(fetchLeaderboard).mockRejectedValueOnce(new Error("down"));
      const wrapper = mountResult({ result: { ...props.result, around } as never });
      wrapper.findComponent({ name: "BonName" }).vm.$emit("saved", { name: "Kalle" });
      await flushPromises();
      expect(wrapper.find(".mock-placement").text()).toBe("2");
    });
  });

  describe("six placement cases", () => {
    const around = (myScore: number, ahead: number) => [
      { isMe: false, rank: 11, score: ahead },
      { isMe: true, rank: 12, score: myScore },
    ];
    const place = (over: Record<string, unknown>) => {
      const section = mountResult(over).get(".place");
      return [section.get("h2").text(), section.find(".note").text()];
    };
    const finish = (myScore: number, ahead = 170) => ({
      result: { ...props.result, around: around(myScore, ahead) } as never,
    });

    it("1: ended early", () => {
      expect(place({ endedEarly: true, result: undefined })).toEqual([
        "Ohne Wertung",
        "Du hast vor dem dritten Fehler aufgehört. In die Rangliste kommen nur Runden, die zu Ende gespielt sind.",
      ]);
    });

    it("2: save failed, can be retried", async () => {
      const wrapper = mountResult({
        finishError: { message: "weg", retryable: true },
        result: undefined,
      });
      expect(wrapper.get(".place").attributes("role")).toBe("alert");
      expect(wrapper.get(".place h2").text()).toBe("Noch nich jespeichert");
      expect(wrapper.get(".place .note").text()).toBe(
        "Dein Ergebnis ist nicht angekommen. Ohne Speichern fehlt die Runde in der Rangliste.",
      );
      await wrapper
        .findAll("button")
        .find((b) => b.text() === "Nochmal speichern")!
        .trigger("click");
      expect(wrapper.emitted("retryFinish")).toHaveLength(1);
    });

    it("3: refused for good, with the server's words and no retry", () => {
      const over = {
        finishError: { message: "Ohne Cookie jibt's keen Ranking.", retryable: false },
        result: undefined,
      };
      expect(place(over)).toEqual(["Ohne Wertung", "Ohne Cookie jibt's keen Ranking."]);
      expect(mountResult(over).text()).not.toContain("Nochmal speichern");
    });

    it("4: stored, but no rank to show", () => {
      expect(place({})).toEqual(["Jespeichert", "Deinen Platz siehst du gleich in der Rangliste."]);
    });

    it("5: a better run of the week counts", () => {
      expect(place(finish(200, 210))).toEqual([
        "Platz 12 diese Woche",
        "Es zählt deine beste Runde der Woche, und die hatte 200 Punkte.",
      ]);
    });

    it("6: this run counts, with the gap to the place ahead", () => {
      expect(place(finish(150))).toEqual([
        "Platz 12 diese Woche",
        "von 400, noch 21 Punkte bis Platz 11",
      ]);
      expect(
        place({ result: { ...props.result, around: [{ isMe: true, rank: 12, score: 150 }] } }),
      ).toEqual(["Platz 12 diese Woche", "von 400, besser jeht’s nich"]);
    });

    it("links to the whole leaderboard", () => {
      expect(mountResult().get(".place a.c-textlink").attributes("href")).toBe(
        "/games/berliner-oder-nicht/rangliste",
      );
    });
  });

  describe("share", () => {
    const text = "Ick hab 150 Punkte bei „Berliner oder nich?“ jeschafft";
    const SHARE = ".actions button:last-child";
    const ranked = {
      ...props.result,
      around: [{ isMe: true, rank: 12, score: 150 }],
    } as never;

    it("uses navigator.share when there is one", async () => {
      const nativeShare = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal("navigator", { share: nativeShare });
      await mountResult({ result: ranked }).find(SHARE).trigger("click");
      expect(nativeShare).toHaveBeenCalledOnce();
      expect(nativeShare.mock.calls[0]?.[0].text).toBe(
        `${text}, Platz 12. Schaffst du mehr? ${window.location.origin}/games/berliner-oder-nicht/share?r=abc`,
      );
    });

    it("names no place when an earlier run of the week was better", async () => {
      const nativeShare = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal("navigator", { share: nativeShare });
      const better = { ...props.result, around: [{ isMe: true, rank: 12, score: 999 }] } as never;
      await mountResult({ result: better }).find(SHARE).trigger("click");
      expect(nativeShare.mock.calls[0]?.[0].text).toContain("jeschafft. Schaffst du mehr?");
    });

    it("builds the share link with the cleaned name", async () => {
      vi.stubGlobal("navigator", { share: vi.fn().mockResolvedValue(undefined) });
      await mountResult({ playerName: "Heil Hitler" }).find(SHARE).trigger("click");
      expect(buildShareUrl).toHaveBeenLastCalledWith(
        expect.objectContaining({ playerName: "Anonym" }),
      );
    });

    it("copies the text otherwise and says so", async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal("navigator", { clipboard: { writeText } });
      const wrapper = mountResult();
      const button = wrapper.find(SHARE);
      expect(button.text()).toBe("Ergebnis teilen");
      await button.trigger("click");
      await vi.waitFor(() => expect(button.text()).toBe("Text kopiert"));
      expect(writeText.mock.calls[0]?.[0]).toContain(`${text}. Schaffst du mehr?`);
    });

    it("says so when the clipboard is blocked, not when the share sheet is dismissed", async () => {
      vi.stubGlobal("navigator", {
        clipboard: {
          writeText: vi.fn().mockRejectedValue(new DOMException("no", "NotAllowedError")),
        },
      });
      const blocked = mountResult();
      await blocked.find(SHARE).trigger("click");
      await vi.waitFor(() => expect(blocked.find("[role=alert]").exists()).toBe(true));
      vi.stubGlobal("navigator", {
        share: vi.fn().mockRejectedValue(new DOMException("no", "AbortError")),
      });
      const dismissed = mountResult();
      await dismissed.find(SHARE).trigger("click");
      await flushPromises();
      expect(dismissed.find("[role=alert]").exists()).toBe(false);
    });

    it("leaves out the rank when there is none", async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal("navigator", { clipboard: { writeText } });
      await mountResult({ result: undefined }).find(SHARE).trigger("click");
      expect(writeText.mock.calls[0]?.[0]).toContain("jeschafft. Schaffst du mehr?");
    });
  });

  it("restarts from the primary button", async () => {
    const wrapper = mountResult();
    const button = wrapper.find("button.c-button[data-variant~='primary']");
    expect(button.text()).toBe("Nochmal spielen");
    await button.trigger("click");
    expect(wrapper.emitted("restart")).toHaveLength(1);
  });

  it("offers the code card in its Noch-kein-Code state", () => {
    expect(mountResult().find(".mock-code").attributes("data-mode")).toBeUndefined();
  });

  it("shows the round, and leaves it out when nothing was answered", () => {
    expect(mountResult().findAll(".c-bon-round li")).toHaveLength(3);
    expect(mountResult({ history: [] }).find(".c-bon-round").exists()).toBe(false);
  });
});
