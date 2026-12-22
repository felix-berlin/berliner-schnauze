import type { CacheEntry } from "@composables/useCacheStorage";
import type { Slots } from "vue";

import PwaCacheBucketList from "@components/PwaCacheBucketList.vue";
import { groupBuckets } from "@lib/offlineData.ts";
import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { h } from "vue";

// virtua measures the DOM, jsdom has no layout: render every line.
vi.mock("virtua/vue", () => ({
  VList: {
    props: ["data"],
    setup:
      (props: { data: unknown[] }, { slots }: { slots: Slots }) =>
      () =>
        h(
          "div",
          props.data.map((item) => slots.default?.({ item })),
        ),
  },
}));

const entry = (over: Partial<CacheEntry>): CacheEntry => ({
  contentType: null,
  date: null,
  size: null,
  url: "https://example.org/x",
  ...over,
});
const render = (...entries: CacheEntry[]) =>
  mount(PwaCacheBucketList, {
    props: { groups: groupBuckets([{ entries, name: "pages" }]), isLocked: false },
  });
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);

describe("PwaCacheBucketList", () => {
  it.each([
    [{ date: minutesAgo(0), size: 2048 }, "2,0 KB, gerade eben"],
    [{ date: minutesAgo(30), size: 500 }, "500 B, vor 30 Min."],
    [{ date: minutesAgo(300) }, "vor 5 Std."],
    [{ date: minutesAgo(60 * 24 * 3) }, "vor 3 Tg."],
    [{ size: 0 }, "0 B"],
    [{}, ""],
  ])("shows size and age of a file, leaving out the unknown (%#)", (over, text) => {
    expect(render(entry(over)).get(".meta").text()).toBe(text);
  });

  it("shows the path and keeps the whole address in the title", () => {
    const file = render(entry({ url: "https://example.org/wort/stulle?a=1" })).get(".file");
    expect(file.get(".path").text()).toBe("/wort/stulle");
    expect(file.attributes("title")).toBe("https://example.org/wort/stulle?a=1");
  });

  it("keeps the delete button outside <summary> and names the group", async () => {
    const wrapper = render(entry({ size: 1 }));
    const button = wrapper.get("button");
    expect(button.element.closest("summary")).toBeNull();
    expect(button.attributes("aria-label")).toBe("Besuchte Seiten löschen");
    await button.trigger("click");
    expect(wrapper.emitted("clear")).toEqual([[expect.objectContaining({ key: "pages" })]]);
  });

  it("makes the list reachable by keyboard with a name", () => {
    const list = render(entry({})).get('[role="group"][tabindex="0"]');
    expect(list.attributes("aria-label")).toBe("Inhalt von Besuchte Seiten");
  });
});
