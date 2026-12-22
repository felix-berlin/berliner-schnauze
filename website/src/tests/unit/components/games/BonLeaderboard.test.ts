import type { LeaderboardReply, PublicEntry } from "@services/bonLeaderboardApi";

import BonLeaderboard from "@components/games/BonLeaderboard.vue";
import { fetchLeaderboard, reportName } from "@services/bonLeaderboardApi";
import { fetchPlayerName } from "@services/bonPlayerApi.ts";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";

const desktop = ref(true);
// The observer of the own row: tests say whether it is in view.
const observer = vi.hoisted(() => ({
  see: (_isIntersecting: boolean) => {},
}));
vi.mock("@vueuse/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@vueuse/core")>()),
  useIntersectionObserver: vi.fn(
    (_target: unknown, callback: (entries: { isIntersecting: boolean }[]) => void) => {
      observer.see = (isIntersecting) => callback([{ isIntersecting }]);
    },
  ),
  useMediaQuery: vi.fn(() => desktop),
}));
const settled = vi.hoisted(() => ({ gate: undefined as Promise<void> | undefined }));
vi.mock("@utils/viewTransition", () => ({
  navigationSettled: () => settled.gate ?? Promise.resolve(),
  vt: (update: () => void) => update(),
}));
vi.mock("@services/bonLeaderboardApi", () => ({ fetchLeaderboard: vi.fn(), reportName: vi.fn() }));
vi.mock("@services/bonPlayerApi.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@services/bonPlayerApi.ts")>()),
  fetchPlayerName: vi.fn(),
}));
vi.mock("@components/games/BonRedeem.vue", () => ({
  default: { name: "BonRedeem", template: "<div class='mock-redeem' />" },
}));

const entry = (rank: number, extra: Partial<PublicEntry> = {}): PublicEntry => ({
  accuracy: 80,
  bestStreak: 6,
  finishedAt: new Date(Date.now() - 86_400_000 * 2).toISOString(),
  id: rank,
  name: `Spieler ${rank}`,
  rank,
  score: 1000 - rank * 10,
  ...extra,
});
const rows = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => entry(from + i));

const reply = (over: Partial<LeaderboardReply> = {}): LeaderboardReply => ({
  entries: rows(1, 25),
  total: 340,
  ...over,
});
const withMe = (rank = 40) =>
  reply({
    entries: Array.from({ length: 25 }, (_, i) =>
      entry(i + 1, i + 1 === rank ? { isMe: true } : {}),
    ),
    me: {
      accuracy: 82,
      around: [
        entry(rank - 2),
        entry(rank - 1),
        entry(rank, { isMe: true, name: "Ich" }),
        entry(rank + 1),
        entry(rank + 2),
      ],
      bestStreak: 6,
      rank,
      score: 600,
    },
  });

const fetchMock = vi.mocked(fetchLeaderboard);
const button = (w: ReturnType<typeof mount>, label: string) =>
  w.findAll("button").find((b) => b.text() === label)!;
const chips = (w: ReturnType<typeof mount>) => w.findAll('[aria-label="Zeitraum"] button');
const mounted: { unmount: () => void }[] = [];
const mountBoard = async (data: LeaderboardReply = reply()) => {
  fetchMock.mockResolvedValue(data);
  const wrapper = mount(BonLeaderboard, {
    attachTo: document.body,
    slots: { crumbs: "<nav>Brotkrumen</nav>" },
  });
  mounted.push(wrapper);
  await flushPromises();
  return wrapper;
};

describe("BonLeaderboard", () => {
  afterEach(() => mounted.splice(0).forEach((w) => w.unmount()));
  beforeEach(() => {
    vi.mocked(fetchPlayerName).mockReset().mockResolvedValue(undefined);
    vi.clearAllMocks();
    desktop.value = true;
    settled.gate = undefined;
    localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("renders the header with the week as default period", async () => {
    const w = await mountBoard();
    expect(w.get("nav").text()).toBe("Brotkrumen");
    expect(w.get("h1").text()).toBe("Rangliste");
    expect(w.text()).toContain("340 Leute haben diese Woche gespielt. Es zählt die beste Runde.");
    expect(chips(w).map((b) => b.text())).toEqual(["Diese Woche", "Dieser Monat", "Insgesamt"]);
    expect(chips(w).map((b) => b.attributes("aria-pressed"))).toEqual(["true", "false", "false"]);
    expect(fetchMock).toHaveBeenCalledWith("week", 0, 25);
  });

  it("keeps the skeleton while the navigation transition plays, then shows the rows", async () => {
    let release!: () => void;
    settled.gate = new Promise<void>((r) => (release = r));
    const w = await mountBoard();
    expect(w.find('[aria-label="Rangliste wird jeladen"]').exists()).toBe(true);
    expect(w.find(".board ol").exists()).toBe(false);
    release();
    await flushPromises();
    expect(w.find('[aria-label="Rangliste wird jeladen"]').exists()).toBe(false);
    expect(w.find(".board ol").exists()).toBe(true);
  });

  it("uses the singular for one player", async () => {
    const w = await mountBoard(reply({ entries: [entry(1)], total: 1 }));
    expect(w.text()).toContain("1 Person hat diese Woche gespielt.");
  });

  it("switching the period reloads from offset 0", async () => {
    const w = await mountBoard();
    await chips(w)[1]!.trigger("click");
    await flushPromises();
    expect(fetchMock).toHaveBeenLastCalledWith("month", 0, 25);
    expect(chips(w)[1]!.attributes("aria-pressed")).toBe("true");
    expect(w.find(".board ol").attributes("aria-label")).toBe("Rangliste Dieser Monat");
    expect(w.text()).toContain("340 Leute haben diesen Monat gespielt.");
  });

  it("lists rows in an ol with a hidden place, accent for 1-3, the own row marked", async () => {
    const w = await mountBoard(withMe(2));
    expect(w.find(".board ol").attributes("aria-label")).toBe("Rangliste Diese Woche");
    const items = w.findAll(".board ol > li");
    expect(items).toHaveLength(25);
    expect(items[0]!.find(".u-sr-only").text()).toBe("Platz");
    expect(items[0]!.find(".rank").attributes("data-state")).toBe("top");
    expect(items[4]!.find(".rank").attributes("data-state")).toBeUndefined();
    const mine = w.find("[aria-current='true']");
    expect(mine.exists()).toBe(true);
    expect(mine.text()).toContain("(du)");
    expect(w.findAll("[aria-current='true']")).toHaveLength(1);
  });

  it("shows anonymous rows with their tag", async () => {
    const w = await mountBoard(reply({ entries: [entry(1, { name: "Anonym", tag: "K7QX" })] }));
    expect(w.find(".board ol").text()).toContain("Anonym");
    expect(w.find(".board ol .name b").text()).toBe("Anonym #K7QX");
  });

  it("desktop: 25 rows plus the own row after a gap, the columns and the Dein-Platz card", async () => {
    const w = await mountBoard(withMe(40));
    expect(w.findAll(".board ol > li")).toHaveLength(25 + 1 + 3);
    expect(w.find(".board ol > li").text()).toContain("80 %");
    const card = w.find("aside");
    expect(card.text()).toContain("Dein Platz");
    expect(card.find(".place").text()).toBe("40 von 340");
    expect(card.text()).toContain("Mit 600 Punkten.");
    const play = card.findAll("a").find((a) => a.text() === "Nochmal spielen");
    expect(play?.attributes("href")).toBe("/games/berliner-oder-nicht");
    expect(w.find('[role="region"]').exists()).toBe(false);
  });

  it("mobile: top 10, a gap, the own row with one neighbour each side", async () => {
    desktop.value = false;
    const w = await mountBoard(withMe(40));
    const ranks = w
      .findAll(".board ol > li:not([aria-hidden]) .rank")
      .map((r) => r.text().replace("Platz", "").trim());
    expect(ranks).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "39", "40", "41"]);
    expect(w.find(".board ol > li[aria-hidden]").text()).toBe("…");
  });

  it("mobile: the bar shows only while the own row is out of view, and jumps to it", async () => {
    desktop.value = false;
    const w = await mountBoard(withMe(40));
    const bar = () => w.find('[role="region"][aria-label="Dein Platz in Kürze"]');
    expect(bar().text()).toContain("600 Punkte");
    expect(bar().text()).toContain("von 340 diese Woche");
    await bar().get("button").trigger("click");
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    expect(document.activeElement?.getAttribute("aria-current")).toBe("true");

    observer.see(true);
    await flushPromises();
    expect(bar().exists()).toBe(false);
    observer.see(false);
    await flushPromises();
    expect(bar().exists()).toBe(true);
  });

  it("mobile: the bar still follows the own row after a period switch moved it up", async () => {
    desktop.value = false;
    const w = await mountBoard(withMe(40));
    vi.mocked(fetchLeaderboard).mockResolvedValue(withMe(3));
    await w
      .findAll("button")
      .find((b) => b.text() === "Insgesamt")!
      .trigger("click");
    await flushPromises();
    await w.get('[aria-label="Dein Platz in Kürze"] button').trigger("click");
    expect(document.activeElement?.getAttribute("aria-current")).toBe("true");
  });

  it("the Dein-Platz card holds the name editor", async () => {
    vi.mocked(fetchPlayerName).mockResolvedValue({ name: "Kalle" });
    const w = await mountBoard(withMe(40));
    expect(w.get("aside .c-bon-name").text()).toContain("Du spielst als Kalle.");
  });

  it("a failed name read keeps the list and leaves out the editor", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.mocked(fetchPlayerName).mockRejectedValue(new Error("down"));
    const w = await mountBoard(withMe());
    expect(warn).toHaveBeenCalledWith("[bon] own name not loaded:", expect.any(Error));
    expect(w.findComponent({ name: "BonName" }).exists()).toBe(false);
    expect(w.text()).toContain("Spieler 1");
    warn.mockRestore();
  });

  it("dates older games in weeks, months and years", async () => {
    const ago = (days: number) => new Date(Date.now() - 86_400_000 * days).toISOString();
    const w = await mountBoard(
      reply({
        entries: [
          entry(1, { finishedAt: ago(20) }),
          entry(2, { finishedAt: ago(90) }),
          entry(3, { finishedAt: ago(800) }),
        ],
        total: 3,
      }),
    );
    expect(w.text()).toContain("vor 3 Wochen");
    expect(w.text()).toContain("vor 3 Monaten");
    expect(w.text()).toContain("vor 2 Jahren");
  });

  it("without a known name there is no editor", async () => {
    vi.mocked(fetchPlayerName).mockResolvedValue(undefined);
    const w = await mountBoard(withMe(40));
    expect(w.find(".c-bon-name").exists()).toBe(false);
  });

  it("after saving, the list is fetched again", async () => {
    vi.mocked(fetchPlayerName).mockResolvedValue({ name: "Kalle" });
    const w = await mountBoard(withMe(40));
    fetchMock.mockClear();
    w.findComponent({ name: "BonName" }).vm.$emit("saved", { name: "Berta" });
    await flushPromises();
    expect(fetchMock).toHaveBeenCalledWith("week", 0, 25);
    expect(w.find(".c-bon-name").text()).toContain("Berta");
  });

  it("mobile with a own row: the card comes after the list", async () => {
    desktop.value = false;
    const w = await mountBoard(withMe(40));
    const aside = w.find("aside");
    expect(aside.exists()).toBe(true);
    expect(w.get(".columns").attributes("data-state")).toBeUndefined();
    const main = w.find(".board ol").element;
    expect(
      main.compareDocumentPosition(aside.element) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("mobile: no gap when the own row is right below the top 10", async () => {
    desktop.value = false;
    const w = await mountBoard(withMe(11));
    expect(w.find(".board ol > li[aria-hidden]").exists()).toBe(false);
  });

  it("Mehr anzeigen appends the next 25", async () => {
    const w = await mountBoard();
    fetchMock.mockResolvedValue(reply({ entries: rows(26, 50) }));
    await w
      .findAll("button")
      .find((b) => b.text() === "Mehr anzeigen")!
      .trigger("click");
    await flushPromises();
    expect(fetchMock).toHaveBeenLastCalledWith("week", 25, 25);
    expect(w.findAll(".board ol > li")).toHaveLength(50);
  });

  it("a failed Mehr anzeigen shows its error, gone after the next try works", async () => {
    const w = await mountBoard();
    const more = () => button(w, "Mehr anzeigen").trigger("click");
    fetchMock.mockRejectedValueOnce(new Error("x"));
    await more();
    await flushPromises();
    expect(w.get("[role='alert']").text()).toBe("Die Rangliste ist gerade nicht zu erreichen.");
    fetchMock.mockResolvedValue(reply({ entries: rows(26, 50) }));
    await more();
    await flushPromises();
    expect(w.find("[role='alert']").exists()).toBe(false);
  });

  it("mobile: Mehr anzeigen first shows the loaded rows, then fetches", async () => {
    desktop.value = false;
    const w = await mountBoard();
    await w
      .findAll("button")
      .find((b) => b.text() === "Mehr anzeigen")!
      .trigger("click");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(w.findAll(".board ol > li")).toHaveLength(25);
  });

  it("report mode: Melden on foreign rows only, reports once and remembers it", async () => {
    vi.mocked(reportName).mockResolvedValue();
    const w = await mountBoard(withMe(2));
    expect(w.findAll(".board ol button[aria-label]")).toHaveLength(0);
    await w
      .findAll("button")
      .find((b) => b.text() === "Namen melden")!
      .trigger("click");
    const buttons = w.findAll(".board ol button[aria-label]");
    expect(buttons).toHaveLength(24);
    await buttons[0]!.trigger("click");
    await flushPromises();
    expect(reportName).toHaveBeenCalledWith(1);
    expect(w.find(".board ol > li").text()).toContain("Gemeldet, danke!");
    expect(JSON.parse(localStorage.getItem("bs-reported-bon-names")!)).toEqual([1]);
    expect(w.findAll(".board ol button[aria-label]")).toHaveLength(23);
  });

  it("remembers reported names across mounts", async () => {
    localStorage.setItem("bs-reported-bon-names", "[3]");
    const w = await mountBoard();
    await w
      .findAll("button")
      .find((b) => b.text() === "Namen melden")!
      .trigger("click");
    expect(w.findAll(".board ol > li")[2]!.text()).toContain("Gemeldet, danke!");
  });

  it("a failed report shows an alert and keeps the button", async () => {
    vi.mocked(reportName).mockRejectedValue(
      new Error("Die Meldung konnte leider nich jesendet werden."),
    );
    const w = await mountBoard();
    await w
      .findAll("button")
      .find((b) => b.text() === "Namen melden")!
      .trigger("click");
    await w.findAll(".board ol button[aria-label]")[0]!.trigger("click");
    await flushPromises();
    expect(w.find("[role='alert']").text()).toContain("Meldung konnte leider nich");
    expect(w.findAll(".board ol button[aria-label]")).toHaveLength(25);
  });

  it("names each Melden button after its row, with the tag for Anonym", async () => {
    const w = await mountBoard(
      reply({ entries: [entry(1), entry(2, { name: "Anonym", tag: "K7QX" })] }),
    );
    await w
      .findAll("button")
      .find((b) => b.text() === "Namen melden")!
      .trigger("click");
    expect(
      w.findAll(".board ol button[aria-label]").map((b) => b.attributes("aria-label")),
    ).toEqual(["Spieler 1 melden", "Anonym #K7QX melden"]);
  });

  it("a 404 settles the row: marked as reported, no alert, no retry", async () => {
    vi.mocked(reportName).mockRejectedValue(
      Object.assign(new Error("Spiel nich jefunden."), { status: 404 }),
    );
    const w = await mountBoard();
    await w
      .findAll("button")
      .find((b) => b.text() === "Namen melden")!
      .trigger("click");
    await w.findAll(".board ol button[aria-label]")[0]!.trigger("click");
    await flushPromises();
    expect(w.find("[role='alert']").exists()).toBe(false);
    expect(w.find(".board ol > li").text()).toContain("Gemeldet, danke!");
  });

  it("shows the server's text for a 429 and keeps the button", async () => {
    vi.mocked(reportName).mockRejectedValue(
      Object.assign(new Error("Zu viele Meldungen."), { status: 429 }),
    );
    const w = await mountBoard();
    await w
      .findAll("button")
      .find((b) => b.text() === "Namen melden")!
      .trigger("click");
    await w.findAll(".board ol button[aria-label]")[0]!.trigger("click");
    await flushPromises();
    expect(w.find("[role='alert']").text()).toBe("Zu viele Meldungen.");
    expect(w.findAll(".board ol button[aria-label]")).toHaveLength(25);
  });

  it("hides Mehr anzeigen when a page comes back empty", async () => {
    const w = await mountBoard();
    fetchMock.mockResolvedValue(reply({ entries: [] }));
    await w
      .findAll("button")
      .find((b) => b.text() === "Mehr anzeigen")!
      .trigger("click");
    await flushPromises();
    expect(w.findAll("button").some((b) => b.text() === "Mehr anzeigen")).toBe(false);
  });

  it("without an own row: says so, links to the game and offers a code", async () => {
    const w = await mountBoard();
    const aside = w.get("aside");
    expect(aside.text()).toContain("Du fehlst hier noch");
    expect(aside.get("a.c-button[data-variant~='primary']").text()).toBe("Los jeht’s");
    expect(aside.find(".mock-redeem").exists()).toBe(true);
  });

  it("without a cookie on mobile the card sits above the list", async () => {
    desktop.value = false;
    const w = await mountBoard();
    expect(w.get(".columns").attributes("data-state")).toBe("first");
    expect(w.find('[role="region"]').exists()).toBe(false);
  });

  it("empty: says so and offers the game", async () => {
    const w = await mountBoard(reply({ entries: [], total: 0 }));
    expect(w.text()).toContain("Hier ist noch Platz");
    expect(w.text()).toContain("In diesem Zeitraum hat noch keiner gespielt.");
    expect(w.text()).toContain("Es zählt die beste Runde.");
    expect(w.find(".board ol").exists()).toBe(false);
    expect(w.get(".empty a.c-button").text()).toBe("Los jeht’s");
  });

  it("loading: skeleton with 8 rows", async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    const w = mount(BonLeaderboard);
    expect(w.findAll('[aria-label="Rangliste wird jeladen"] > span')).toHaveLength(8);
    expect(w.find("[aria-busy='true']").exists()).toBe(true);
  });

  it("error: alert and retry", async () => {
    fetchMock.mockRejectedValueOnce(new Error("x"));
    const w = mount(BonLeaderboard);
    await flushPromises();
    expect(w.find("[role='alert']").text()).toContain(
      "Die Rangliste ist gerade nicht zu erreichen.",
    );
    fetchMock.mockResolvedValue(reply());
    await w
      .findAll("button")
      .find((b) => b.text() === "Nochmal versuchen")!
      .trigger("click");
    await flushPromises();
    expect(w.find("[role='alert']").exists()).toBe(false);
    expect(w.findAll(".board ol > li")).toHaveLength(25);
  });

  it("ignores a late reply of the period that was left", async () => {
    let resolveWeek: (r: LeaderboardReply) => void = () => {};
    fetchMock.mockReturnValueOnce(new Promise((r) => (resolveWeek = r)));
    const w = mount(BonLeaderboard);
    fetchMock.mockResolvedValueOnce(reply({ entries: [entry(1, { name: "Monat" })] }));
    await chips(w)[1]!.trigger("click");
    await flushPromises();
    resolveWeek(reply({ entries: [entry(1, { name: "Woche" })] }));
    await flushPromises();
    expect(w.find(".board ol").text()).toContain("Monat");
  });
});
