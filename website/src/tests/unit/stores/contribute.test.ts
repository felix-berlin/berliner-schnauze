import { closeContributeForm, openContributeForm, openForm } from "@stores/contribute.ts";
import { beforeEach, describe, expect, it, vi } from "vitest";

const trackEvent = vi.hoisted(() => vi.fn());
vi.mock("@utils/analytics", () => ({ trackEvent }));

describe("contribute store", () => {
  beforeEach(() => {
    openForm.set(null);
    trackEvent.mockClear();
  });

  it("opening a form replaces the open one", () => {
    openContributeForm("example");
    openContributeForm("fact");
    expect(openForm.get()).toBe("fact");
  });

  it("closing only affects the open form", () => {
    openContributeForm("fact");
    closeContributeForm("example");
    expect(openForm.get()).toBe("fact");
    closeContributeForm("fact");
    expect(openForm.get()).toBeNull();
  });

  it("tracks every opening with the form type", () => {
    openContributeForm("story");
    expect(trackEvent).toHaveBeenCalledWith("Word", "Contribute opened", "story");
  });
});
