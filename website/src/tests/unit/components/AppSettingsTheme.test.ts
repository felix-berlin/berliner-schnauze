import AppSettingsTheme from "@components/AppSettingsTheme.vue";
import { $isDarkMode } from "@stores/darkMode.ts";
import { trackEvent } from "@utils/analytics";
import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

vi.mock("@utils/analytics", () => ({ trackEvent: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
  $isDarkMode.set(false);
});

describe("AppSettingsTheme.vue", () => {
  it("offers three named radios, the previews hidden from screen readers", () => {
    const w = mount(AppSettingsTheme);
    expect(w.get("legend").text()).toBe("Aussehen wählen");
    expect(w.findAll(".name").map((n) => n.text())).toEqual(["Hell", "Dunkel", "Wie mein Gerät"]);
    expect(w.findAll(".preview").every((p) => p.attributes("aria-hidden") === "true")).toBe(true);
    expect(w.findAll("input").map((i) => i.element.checked)).toEqual([true, false, false]);
  });

  it.each([
    [1, true, "Dark Mode"],
    [0, false, "Light Mode"],
    [2, null, "System"],
  ])("radio %d stores %s", async (index, value, event) => {
    $isDarkMode.set(value === true ? false : true);
    const w = mount(AppSettingsTheme);
    await w.findAll("input")[index]!.setValue(true);
    expect($isDarkMode.get()).toBe(value);
    expect(trackEvent).toHaveBeenCalledWith("Color Mode", event, "Settings");
  });

  it("follows the picker in the menu", async () => {
    const w = mount(AppSettingsTheme);
    $isDarkMode.set(true);
    await nextTick();
    expect(w.findAll("input")[1]!.element.checked).toBe(true);
  });
});
