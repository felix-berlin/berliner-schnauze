import BonHUD from "@components/games/BonHUD.vue";
import BonStreak from "@components/games/BonStreak.vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

const base = { lives: 3, score: 0, streak: 0 };
const hud = (props: Partial<typeof base> = {}) => mount(BonHUD, { props: { ...base, ...props } });

describe("BonHUD.vue", () => {
  it("announces the lives as one image", () => {
    const wrapper = hud({ lives: 2 });
    const img = wrapper.find('[role="img"]');
    expect(img.attributes("aria-label")).toBe("Noch 2 Leben von 3");
    expect(img.findAll("svg")).toHaveLength(3);
    expect(img.findAll('[data-state="lost"]')).toHaveLength(1);
  });

  it("shows the points in a polite live region", () => {
    expect(hud({ score: 42 }).find('[aria-live="polite"]').text()).toBe("42Punkte");
  });

  it("marks a gain, not a fresh start", async () => {
    const wrapper = hud({ score: 10 });
    expect(wrapper.find(".points").attributes("data-state")).toBeUndefined();
    await wrapper.setProps({ score: 20 });
    expect(wrapper.find(".points").attributes("data-state")).toBe("gain");
  });
});

describe("BonStreak.vue", () => {
  const line = (streak: number, over: boolean) =>
    mount(BonStreak, { props: { over, streak } })
      .findAll(".line > *")
      .map((part) => part.text());

  it.each<[number, boolean, string[]]>([
    [0, false, ["Noch keine Serie", "noch 3 bis ×2"]],
    [1, false, ["Serie 1", "noch 2 bis ×2"]],
    [4, false, ["Serie 4, Punkte ×2", "noch 2 bis ×3"]],
    [12, false, ["Serie 12, Punkte ×5", "mehr jeht nich"]],
    [7, true, ["Runde vorbei", ""]],
  ])("streak %i, over %s: %s", (streak, over, parts) => {
    expect(line(streak, over)).toEqual(parts);
  });

  it("fills one field per card and marks the reached steps, none once over", () => {
    const wrapper = mount(BonStreak, { props: { streak: 7 } });
    expect(wrapper.findAll(".field")).toHaveLength(10);
    expect(wrapper.findAll('.field[data-state="on"]')).toHaveLength(7);
    expect(wrapper.findAll('.mark[data-state="on"]').map((m) => m.text())).toEqual(["×2", "×3"]);
    const over = mount(BonStreak, { props: { over: true, streak: 7 } });
    expect(over.findAll('[data-state="on"]')).toHaveLength(0);
  });

  it("leaves the line out in the example of the rules", () => {
    expect(
      mount(BonStreak, { props: { example: true, streak: 4 } })
        .find(".line")
        .exists(),
    ).toBe(false);
  });
});
