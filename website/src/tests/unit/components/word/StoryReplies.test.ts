import StoryReplies from "@components/word/StoryReplies.vue";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@utils/analytics", () => ({ trackEvent }));


import { installPopover } from "../../helpers/popover.ts";

const reply = (id: number, extra: Record<string, unknown> = {}) => ({
  byOperator: false,
  createdAt: new Date(Date.now() - 86_400_000).toISOString(),
  id: String(id),
  text: `Antwort ${id}`,
  ...extra,
});
const mountReplies = (n: number, extra: Record<string, unknown> = {}) =>
  mount(StoryReplies, {
    props: {
      replies: Array.from({ length: n }, (_, i) => reply(i + 1)),
      reported: [],
      reporting: null,
      ...extra,
    } as never,
    slots: { form: "<i class='form' />" },
  });

let uninstall: (() => void) | undefined;
afterEach(() => uninstall?.());

describe("StoryReplies", () => {
  it("renders nothing without replies", () => {
    expect(mountReplies(0).find(".c-story-replies").exists()).toBe(false);
  });

  it("shows two replies and a button for the rest", async () => {
    const w = mountReplies(5);
    expect(w.findAll("li.reply")).toHaveLength(2);
    const more = w.find("button.more");
    expect(more.text()).toBe("3 weitere Antworten zeigen");
    await more.trigger("click");
    expect(w.findAll("li.reply")).toHaveLength(5);
    expect(w.find("button.more").exists()).toBe(false);
  });

  it("says weitere Antwort for exactly one more", () => {
    expect(mountReplies(3).find("button.more").text()).toBe("1 weitere Antwort zeigen");
  });

  it("shows the operator with the label Wörterbuch and everyone else by name or aus der Community", () => {
    uninstall = installPopover();
    const w = mountReplies(0, {
      replies: [reply(1, { byOperator: true }), reply(2, { name: "Icke" }), reply(3)],
    });
    const items = w.findAll("li.reply");
    expect(items[0]!.text()).toContain("Berliner Schnauze");
    expect(items[0]!.text()).toContain("Wörterbuch");
    expect(items[1]!.text()).toContain("Icke");
    expect(items[1]!.text()).not.toContain("Wörterbuch");
  });

  it("anchors every reply and has the Mehr menu on it", () => {
    uninstall = installPopover();
    const w = mountReplies(1);
    expect(w.find("li.reply").attributes("id")).toBe("reply-1");
    expect(w.find("button[aria-haspopup=menu]").exists()).toBe(true);
  });

  it("emits copy and report with the reply and renders the form slot under the reported one", async () => {
    uninstall = installPopover();
    const w = mountReplies(2, { reporting: "2" });
    expect(w.findAll("li.reply")[1]!.find("i.form").exists()).toBe(true);
    expect(w.findAll("li.reply")[0]!.find("i.form").exists()).toBe(false);
  });

  it("forwards the menu actions of a reply", async () => {
    uninstall = installPopover();
    const w = mountReplies(1, { attachTo: undefined });
    const menu = w.findComponent({ name: "StoryMenu" });
    menu.vm.$emit("copy");
    menu.vm.$emit("report");
    expect(w.emitted("copy")![0]![0]).toMatchObject({ id: "1" });
    expect(w.emitted("report")![0]![0]).toMatchObject({ id: "1" });
  });
});

describe("StoryReplies tracking", () => {
  it("tracks expanding with the number of replies it reveals", async () => {
    await mountReplies(5).find("button.more").trigger("click");
    expect(trackEvent).toHaveBeenCalledWith("Word", "Replies expanded", "", 3);
  });
});
