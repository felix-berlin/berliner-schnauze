import type { PublicEntry } from "@services/bonLeaderboardApi";

import BonPlacement from "@components/games/BonPlacement.vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

const entry = (rank: number, score: number, over: Partial<PublicEntry> = {}): PublicEntry => ({
  accuracy: 80,
  bestStreak: 5,
  finishedAt: "2026-11-10T10:00:00.000Z",
  id: rank,
  name: `Spieler ${rank}`,
  rank,
  score,
  tag: "ABCD",
  ...over,
});

const around = [
  entry(10, 400),
  entry(11, 380),
  entry(12, 350, { isMe: true, name: "Berta" }),
  entry(13, 300),
  entry(14, 290),
];

const place = (list: PublicEntry[] = around) => mount(BonPlacement, { props: { around: list } });

describe("BonPlacement", () => {
  it("lists the rows with the own one marked", () => {
    const wrapper = place();
    const rows = wrapper.findAll("li");
    expect(rows).toHaveLength(5);
    const mine = wrapper.findAll('[aria-current="true"]');
    expect(mine).toHaveLength(1);
    expect(mine[0]?.text()).toContain("Berta");
    expect(mine[0]?.text()).toContain("12");
    expect(mine[0]?.text()).toContain("350");
  });

  it("marks the own row for readers too and formats the points", () => {
    const wrapper = place([entry(1, 1200, { isMe: true })]);
    expect(wrapper.text()).toContain("(du)");
    expect(wrapper.text()).toContain("1.200");
    expect(wrapper.text()).toContain("Platz 1");
  });

  it("shows the tag next to the name", () => {
    expect(place().text()).toContain("#ABCD");
  });
});
