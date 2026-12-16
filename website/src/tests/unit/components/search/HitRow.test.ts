import HitRow from "@components/search/HitRow.vue";
import { isVoicePlaying, toggleVoice } from "@composables/useVoicePlayer.ts";
import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

import { hit } from "./fixtures";

vi.mock("@composables/useVoicePlayer.ts", () => ({
  isVoicePlaying: vi.fn(() => false),
  newVoiceKey: () => "voice-1",
  toggleVoice: vi.fn(),
}));
const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@utils/analytics", () => ({ trackEvent }));

type Props = InstanceType<typeof HitRow>["$props"];
const row = (props: Partial<Props> = {}) =>
  mount(HitRow, {
    props: {
      active: false,
      hit: hit("Quarkwolke", 0, {
        article: "die",
        wordProperties: {
          ...hit("Quarkwolke").entry.wordProperties,
          translations: ["weiches Gebäck", "Wolke aus Quark"],
        },
      }),
      id: "treffer-quarkwolke",
      q: "",
      wotd: false,
      ...props,
    } as Props,
  });

describe("HitRow", () => {
  it("is an option that links the word", () => {
    const w = row({ active: true });
    expect(w.attributes("role")).toBe("option");
    expect(w.attributes("aria-selected")).toBe("true");
    expect(w.element.tagName).toBe("A");
    expect(w.attributes("href")).toBe("/wort/quarkwolke");
    expect(w.attributes("tabindex")).toBe("-1");
    // nothing interactive inside an option (axe nested-interactive)
    expect(w.element.querySelector("a, button, [tabindex]")).toBeNull();
    expect(w.text()).toContain("Quarkwolke, die");
  });

  it("shows up to 3 meanings and a plain +n for the rest, not a link", () => {
    const base = hit("Quarkwolke");
    const w = row({
      hit: {
        ...base,
        entry: {
          ...base.entry,
          wordProperties: { ...base.entry.wordProperties, translations: ["a", "b", "c", "d", "e"] },
        },
      },
    });
    const meanings = w.get("[data-meanings]");
    expect(meanings.text().replace(/\s+/g, " ")).toContain("a; b; c");
    expect(meanings.text()).not.toContain("d");
    const more = meanings.get(".more");
    expect(more.text()).toBe("+2");
    expect(more.element.tagName).toBe("SPAN");
    expect(w.findAll("a")).toHaveLength(1); // the row itself
  });

  it("shows exactly 3 meanings without a +n", () => {
    const base = hit("Quarkwolke");
    const w = row({
      hit: {
        ...base,
        entry: {
          ...base.entry,
          wordProperties: { ...base.entry.wordProperties, translations: ["a", "b", "c"] },
        },
      },
    });
    expect(w.find(".more").exists()).toBe(false);
  });

  it("names the alternative word a hit was found through, under the meanings", () => {
    const base = hit("Cislaweng");
    const w = row({
      hit: {
        ...base,
        entry: { ...base.entry, alternatives: [{ kind: "spelling", word: "Schisslaweng" }] },
      },
      q: "schiss",
    });
    const via = w.get(".via");
    expect(via.text()).toBe("Gefunden über die Schreibweise Schisslaweng");
    expect(via.get("b").text()).toBe("Schisslaweng");
    expect(w.find("[data-meanings]").element.compareDocumentPosition(via.element) & 4).toBeTruthy();
  });

  it("shows no such line when the headword matches or there is no alternative word", () => {
    expect(row({ q: "quark" }).find(".via").exists()).toBe(false);
    expect(row({ q: "" }).find(".via").exists()).toBe(false);
  });

  it("separates meanings by a decorative circle plus a hidden ;", () => {
    const w = row();
    const meanings = w.get("[data-meanings]");
    expect(meanings.findAll('[aria-hidden="true"]')).toHaveLength(1);
    expect(meanings.get(".u-sr-only").text()).toBe(";");
    expect(meanings.text().replace(/\s+/g, " ")).toBe("weiches Gebäck; Wolke aus Quark");
  });

  it("marks the query in word and meanings from 3 letters", () => {
    expect(
      row({ q: "quark" })
        .findAll("mark")
        .map((m) => m.text()),
    ).toEqual(["Quark", "Quark"]);
    expect(row({ q: "qu" }).findAll("mark")).toHaveLength(0);
  });

  it("has no play button without audio, but keeps the slot", () => {
    const w = row();
    expect(w.find('[data-play="audio"]').exists()).toBe(false);
    expect(w.find('[data-play="empty"]').exists()).toBe(true);
  });

  it("plays by pointer without following the link; hidden from the accessibility tree", () => {
    const w = row({ hit: hit("Quarkwolke", 0, { audio: "https://example.test/a.mp3" }) });
    const play = w.get('[data-play="audio"]');
    expect(play.attributes("aria-hidden")).toBe("true");
    expect(play.element.tagName).toBe("SPAN");
    const parent = vi.fn();
    w.element.addEventListener("click", parent);
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    play.element.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true); // the link is not followed
    expect(parent).not.toHaveBeenCalled(); // and the click does not bubble to the row
    expect(toggleVoice).toHaveBeenCalledWith(
      "voice-1",
      "https://example.test/a.mp3",
      undefined,
      "quarkwolke",
    );
  });

  it("shows jesagt from 10 votes, zu wenig Stimmen below", () => {
    const many = row({ hit: hit("Quarkwolke", 0, { usage: { say: 0.63, votes: 40 } }) });
    expect(many.text()).toContain("jesagt");
    expect(many.text()).toContain("63 %");
    expect(many.get("[title]").attributes("title")).toBe("Anteil „Sag ick selbst“ in der Umfrage");

    const few = row({ hit: hit("Quarkwolke", 0, { usage: { say: 0.63, votes: 9 } }) });
    expect(few.text()).toContain("zu wenig Stimmen");
    expect(few.text()).not.toContain("63 %");
  });

  it("uses the share of the chosen Bezirk", () => {
    const w = row({
      hit: hit("Quarkwolke", 0, {
        usage: { areas: { mitte: { say: 0.2, votes: 12 } }, say: 0.63, votes: 40 },
      }),
      scope: { area: "mitte" },
    });
    expect(w.text()).toContain("20 %");
  });

  it("shows the Wort des Tages and Gerade beliebt badges", () => {
    const w = row({ trendRank: 3, wotd: true });
    expect(w.text()).toContain("Wort des Tages");
    expect(w.text()).toContain("Gerade beliebt");
    expect(row({ trendRank: 11 }).text()).not.toContain("Gerade beliebt");
  });

  it("shows the stop icon while this row's audio plays", async () => {
    vi.mocked(isVoicePlaying).mockReturnValueOnce(true);
    const w = row({ hit: hit("Quarkwolke", 0, { audio: "https://example.test/a.mp3" }) });
    await vi.waitFor(() =>
      expect(w.find('[data-play="audio"] [data-testid="icon-lucide-square"]').exists()).toBe(true),
    );
  });

  it("badges: word of the day, and trend only inside the top 10", () => {
    const badges = (props: Partial<Props>) => row(props).findAll(".badge").length;
    expect(badges({ wotd: true })).toBe(1);
    expect(badges({ trendRank: 10 })).toBe(1);
    expect(badges({ trendRank: 11 })).toBe(0);
    expect(badges({})).toBe(0);
  });

  it("names the first word type", () => {
    expect(row().get(".pos").text()).toBe("Substantiv");
    expect(
      row({ hit: hit("Quarkwolke", 0, { berlinerischWordTypes: [] }) })
        .find(".pos")
        .exists(),
    ).toBe(false);
  });
});

describe("HitRow tracking", () => {
  it("tracks a click on the word with its position", async () => {
    trackEvent.mockClear();
    await row({ position: 3 }).trigger("click");
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Search", "Result clicked", "quarkwolke", 3);
  });

  it("names a click on an AI hit apart", async () => {
    trackEvent.mockClear();
    await row({ ai: true, position: 1 }).trigger("click");
    expect(trackEvent).toHaveBeenCalledWith("Search", "AI result clicked", "quarkwolke", 1);
  });
});
