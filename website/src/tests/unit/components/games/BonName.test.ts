import BonName from "@components/games/BonName.vue";
import { $bonStats } from "@stores/bonStats";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buttonByText } from "../../helpers/dom.ts";

const { renamePlayer } = vi.hoisted(() => ({ renamePlayer: vi.fn() }));

vi.mock("@services/bonPlayerApi.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@services/bonPlayerApi.ts")>()),
  renamePlayer,
}));

const fail = (status: number) => Object.assign(new Error("x"), { status });
let wrapper: VueWrapper;

const open = async (props: { name: string; tag?: string } = { name: "Kalle" }) => {
  wrapper = mount(BonName, { attachTo: document.body, props });
  await wrapper.find("button").trigger("click");
  return wrapper.find("input");
};

beforeEach(() => {
  vi.useFakeTimers();
  renamePlayer.mockReset();
  $bonStats.setKey("playerName", "Kalle");
});

afterEach(() => {
  wrapper.unmount();
  vi.useRealTimers();
});

const submit = async () => {
  await wrapper.get("form").trigger("submit");
  await flushPromises();
};

describe("display", () => {
  it("shows a known name with a collapsed link", () => {
    wrapper = mount(BonName, { props: { name: "Kalle", tag: "K7QX" } });
    expect(wrapper.text()).toContain("Du spielst als Kalle.");
    expect(wrapper.text()).not.toContain("#K7QX");
    const link = wrapper.get("button");
    expect(link.text()).toBe("Ändern");
    expect(link.attributes("aria-expanded")).toBe("false");
    expect(wrapper.find("input").exists()).toBe(false);
  });

  it.each(["Anonym", ""])(
    "opens the form for a nameless player (%j), with the tag",
    async (name) => {
      wrapper = mount(BonName, { props: { name, tag: "K7QX" } });
      expect(wrapper.get("label").text()).toBe("Wie willst du hier heißen?");
      expect(wrapper.get("input").attributes("placeholder")).toBe("Anonym #K7QX");
      expect(wrapper.text()).not.toContain("Abbrechen");
      await wrapper.get("input").trigger("keydown", { key: "Escape" });
      expect(wrapper.find("input").exists()).toBe(true);
    },
  );
});

describe("editor", () => {
  it("opens prefilled, focused and selected", async () => {
    const input = await open();
    const el = input.element as HTMLInputElement;
    expect(wrapper.find("[aria-expanded]").exists()).toBe(false);
    expect(el.value).toBe("Kalle");
    expect(document.activeElement).toBe(el);
    expect([el.selectionStart, el.selectionEnd]).toEqual([0, 5]);
    expect(input.attributes()).toMatchObject({ autocomplete: "nickname", maxlength: "24" });
    expect(wrapper.text()).toContain(
      "Höchstens 24 Zeichen, für alle sichtbar. Ohne Namen bleibst du anonym.",
    );
  });

  it("closes on Esc and Abbrechen without a call", async () => {
    const input = await open();
    await input.trigger("keydown", { key: "Escape" });
    expect(wrapper.find("input").exists()).toBe(false);
    expect(wrapper.get("button").attributes("aria-expanded")).toBe("false");
    await wrapper.get("button").trigger("click");
    await buttonByText(wrapper, "Abbrechen").trigger("click");
    expect(wrapper.find("input").exists()).toBe(false);
    expect(renamePlayer).not.toHaveBeenCalled();
  });

  it("saves once while a save is in flight", async () => {
    let resolve!: (v: unknown) => void;
    renamePlayer.mockReturnValue(new Promise((r) => (resolve = r)));
    const input = await open();
    await input.setValue("Kalle2");
    await submit();
    await submit();
    expect(renamePlayer).toHaveBeenCalledTimes(1);
    expect(renamePlayer).toHaveBeenCalledWith("Kalle2");
    expect(wrapper.find("button[aria-busy=true]").exists()).toBe(true);
    expect((input.element as HTMLInputElement).disabled).toBe(true);
    resolve({ name: "Kalle2" });
    await flushPromises();
  });

  it("on success remembers, emits and confirms", async () => {
    renamePlayer.mockResolvedValue({ name: "Kalle2" });
    const input = await open();
    await input.setValue("Kalle2");
    await submit();
    expect(wrapper.emitted("saved")).toEqual([[{ name: "Kalle2" }]]);
    expect($bonStats.get().playerName).toBe("Kalle2");
    expect(wrapper.text()).toContain("Du spielst als Kalle2.");
    expect(wrapper.get("[role=status]").text()).toBe("Jespeichert");
  });

  it("422 keeps the field open and marks it invalid", async () => {
    renamePlayer.mockRejectedValue(fail(422));
    await open();
    await submit();
    expect(wrapper.find("input").attributes("aria-invalid")).toBe("true");
    expect(wrapper.text()).toContain("Der Name jeht so nich. Bitte keine Beleidigungen.");
    expect((wrapper.find("input").element as HTMLInputElement).disabled).toBe(false);
  });

  it("422 on a far-right name points to exit help", async () => {
    renamePlayer.mockRejectedValue(fail(422));
    const input = await open();
    await input.setValue("Nazi");
    await submit();
    expect(wrapper.find("input").attributes("aria-invalid")).toBe("true");
    expect(wrapper.text()).toContain("Rechtsextreme Namen jibt’s hier nich.");
    expect(wrapper.get("a").attributes("href")).toBe("https://www.exit-deutschland.de/");
  });

  it("429 shows the limit text", async () => {
    renamePlayer.mockRejectedValue(fail(429));
    await open();
    await submit();
    expect(wrapper.text()).toContain("Für heute reicht’s mit Umbenennen. Morgen geht es wieder.");
  });

  it.each([502, undefined])(
    "status %s shows the network text and can be sent again",
    async (status) => {
      renamePlayer.mockRejectedValueOnce(status ? fail(status) : new Error("offline"));
      await open();
      await submit();
      expect(wrapper.text()).toContain("Dein Name ist nicht angekommen. Versuch es noch mal.");
      renamePlayer.mockResolvedValueOnce({ name: "Kalle" });
      await submit();
      expect(renamePlayer).toHaveBeenCalledTimes(2);
      expect(wrapper.emitted("saved")).toHaveLength(1);
    },
  );
});
