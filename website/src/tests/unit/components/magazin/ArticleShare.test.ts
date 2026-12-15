import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";

vi.mock("astro:env/client", () => ({
  SITE_URL: "https://berliner-schnauze.wtf",
}));

const copy = vi.fn().mockResolvedValue(undefined);
vi.mock("@vueuse/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@vueuse/core")>()),
  useClipboard: vi.fn(() => ({ copied: ref(false), copy, isSupported: ref(true), text: ref("") })),
}));

vi.mock("@stores/toastNotify.ts", () => ({ createToastNotify: vi.fn() }));
vi.mock("@utils/analytics", () => ({ trackEvent: vi.fn() }));

const props = { title: "Ein Beispieltitel", url: "/magazin/ein-beispiel" };

describe("ArticleShare.vue", () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

    expect(copy).toHaveBeenCalledWith("https://berliner-schnauze.wtf/magazin/ein-beispiel");
    expect(createToastNotify).toHaveBeenCalledWith({ message: "Link kopiert", status: "success" });
    expect(trackEvent).toHaveBeenCalledWith("Magazin Share", "Link copied", "Ein Beispieltitel");
  });
});
