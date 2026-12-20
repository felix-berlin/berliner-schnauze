import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("astro:env/client", () => ({
  SITE_URL: "https://berliner-schnauze.wtf",
}));

const writeText = vi.fn().mockResolvedValue(undefined);
Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });

vi.mock("@stores/toastNotify.ts", () => ({ createToastNotify: vi.fn() }));
vi.mock("@utils/analytics", () => ({ trackEvent: vi.fn() }));

const props = { title: "Ein Beispieltitel", url: "/magazin/ein-beispiel" };

describe("ArticleShare.vue", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    writeText.mockResolvedValue(undefined);
  });

  it("is a button labelled „Link kopieren“", async () => {
    const ArticleShare = (await import("@components/magazin/ArticleShare.vue")).default;
    const wrapper = mount(ArticleShare, { props });
    expect(wrapper.get("button").text()).toBe("Link kopieren");
  });

  it("copies the full URL and shows the toast „Link kopiert“", async () => {
    const { createToastNotify } = await import("@stores/toastNotify.ts");
    const { trackEvent } = await import("@utils/analytics");
    const ArticleShare = (await import("@components/magazin/ArticleShare.vue")).default;
    await mount(ArticleShare, { props }).get("button").trigger("click");
    await Promise.resolve();

    expect(writeText).toHaveBeenCalledWith("https://berliner-schnauze.wtf/magazin/ein-beispiel");
    expect(createToastNotify).toHaveBeenCalledWith({ status: "success", title: "Link kopiert" });
    expect(trackEvent).toHaveBeenCalledWith("Magazin Share", "Link copied", "Ein Beispieltitel");
  });

  it("reports a failed copy instead of „Link kopiert“", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    const { createToastNotify } = await import("@stores/toastNotify.ts");
    const { trackEvent } = await import("@utils/analytics");
    const ArticleShare = (await import("@components/magazin/ArticleShare.vue")).default;
    await mount(ArticleShare, { props }).get("button").trigger("click");
    await Promise.resolve();

    expect(createToastNotify).toHaveBeenCalledWith({
      status: "error",
      text: "Der Link konnte nicht kopiert werden. Kopier ihn aus der Adresszeile.",
      title: "Kopieren jeht nich",
    });
    expect(trackEvent).not.toHaveBeenCalled();
  });
});
