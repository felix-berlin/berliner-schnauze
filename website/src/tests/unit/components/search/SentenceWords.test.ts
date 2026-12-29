import SentenceWords from "@components/search/SentenceWords.vue";
import { mount } from "@vue/test-utils";
import { expect, it, vi } from "vitest";

import { entry } from "./fixtures";

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }));
vi.mock("@utils/analytics", () => ({ trackEvent }));

it("links every known word, names the unknown ones and counts a click", async () => {
  const w = mount(SentenceWords, {
    props: {
      words: [
        { hits: [entry("Zuppel"), entry("Wumpe")], term: "kasten" },
        { hits: [], term: "xx" },
      ],
    },
  });
  expect(w.findAll("dt").map((x) => x.text())).toEqual(["kasten"]);
  expect(w.findAll("a").map((a) => a.attributes("href"))).toEqual(["/wort/zuppel", "/wort/wumpe"]);
  expect(w.text()).toContain("Bedeutung von Zuppel");
  expect(w.text()).toContain("Nich jefunden: xx");
  await w.get("a").trigger("click");
  expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Search", "Word by word", "zuppel");
});
