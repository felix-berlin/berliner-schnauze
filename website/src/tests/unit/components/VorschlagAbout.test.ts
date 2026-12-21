import VorschlagAbout from "@components/VorschlagAbout.vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

const mountAbout = (props: Record<string, unknown> = {}) =>
  mount(VorschlagAbout, {
    props: { modelValue: { email: "", name: "" }, remember: true, stored: false, ...props },
  });

describe("VorschlagAbout", () => {
  it("marks the e-mail field invalid and shows the error", () => {
    const w = mountAbout({ error: "Die E-Mail-Adresse sieht nicht vollständig aus." });
    expect(w.text()).toContain("Die E-Mail-Adresse sieht nicht vollständig aus.");
    expect(w.find("input[type=email]").attributes("aria-invalid")).toBe("true");
  });

  it("offers the tick until the details are stored, then 'Vergessen'", async () => {
    const fresh = mountAbout();
    await fresh.find("input[type=checkbox]").setValue(false);
    expect(fresh.emitted("update:remember")).toEqual([[false]]);

    const stored = mountAbout({ stored: true });
    expect(stored.find("input[type=checkbox]").exists()).toBe(false);
    await stored.find("button").trigger("click");
    expect(stored.emitted("forget")).toHaveLength(1);
  });
});
