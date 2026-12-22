import type { FundingWallet } from "@services/payload/site.ts";

import { createToastNotify } from "@stores/toastNotify.ts";
import { trackEvent } from "@utils/analytics";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { computed, ref } from "vue";

const { copy, supported } = vi.hoisted(() => ({ copy: vi.fn(), supported: { value: true } }));

vi.mock("@vueuse/core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@vueuse/core")>();
  return {
    ...actual,
    useClipboard: () => ({
      copied: ref(false),
      isSupported: computed(() => supported.value),
      text: ref(""),
    }),
    useMounted: () => ref(true),
  };
});
vi.mock("@stores/toastNotify.ts", () => ({ createToastNotify: vi.fn() }));
vi.mock("@utils/analytics", () => ({ trackEvent: vi.fn() }));

const EVM = "0x4A21A332cAc9809dBCAdcD4CeDD43fdF32661eeE";
const BITCOIN = "bc1qdp6ucj4pcp7w94y4nevktzazpul53pr2jxt040";

const wallets: FundingWallet[] = [
  { address: EVM, chains: ["Ethereum", "Base", "Polygon"] },
  { address: BITCOIN, chains: ["Bitcoin"] },
];

const render = async () => {
  const DonationWallets = (await import("@components/DonationWallets.vue")).default;
  return mount(DonationWallets, { attachTo: document.body, props: { wallets } });
};

afterEach(() => {
  vi.useRealTimers();
  vi.doUnmock("uqr");
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("navigator", { clipboard: { writeText: copy } });
  copy.mockResolvedValue(undefined);
  supported.value = true;
  document.body.innerHTML = "";
});

describe("DonationWallets.vue", () => {
  it("names a row after the first network and reveals the others", async () => {
    const wrapper = await render();
    const rows = wrapper.findAll(".list > li");
    expect(rows).toHaveLength(2);
    expect(rows[0]!.get("strong").text()).toBe("Ethereum");
    const more = rows[0]!.get("button.more");
    expect(more.text()).toBe("auch für 2 weitere Netze");
    expect(more.attributes("aria-expanded")).toBe("false");
    expect(rows[0]!.get(".chains").attributes("data-open")).toBeUndefined();
    await more.trigger("click");
    expect(more.attributes("aria-expanded")).toBe("true");
    expect(rows[0]!.get(".chains").attributes("data-open")).toBe("");
    expect(rows[0]!.findAll(".chains li").map((li) => li.text())).toEqual(["Base", "Polygon"]);
    expect(rows[1]!.find("button.more").exists()).toBe(false);
  });

  it("shows the address in groups without any character in between", async () => {
    const wrapper = await render();
    const code = wrapper.get("code");
    expect(code.attributes("aria-hidden")).toBe("true");
    expect(code.element.textContent).toBe(EVM);
    expect(code.findAll("span")[0]!.text()).toBe("0x");
    expect(wrapper.get(".full").text()).toBe(EVM);
  });

  it("copies the full address, says so once and tracks the first network", async () => {
    const wrapper = await render();
    const button = wrapper.get('[aria-label="Adresse für Bitcoin kopieren"]');
    await button.trigger("click");
    await flushPromises();
    expect(copy).toHaveBeenCalledWith(BITCOIN);
    expect(button.text()).toContain("Kopiert");
    expect(wrapper.get('[role="status"]').text()).toBe("Bitcoin-Adresse kopiert");
    expect(createToastNotify).not.toHaveBeenCalled();
    expect(trackEvent).toHaveBeenCalledWith("Donation", "copy-address", "Bitcoin");
  });

  it("returns to „Kopieren“ after two seconds", async () => {
    vi.useFakeTimers();
    const wrapper = await render();
    const button = wrapper.get('[aria-label="Adresse für Bitcoin kopieren"]');
    await button.trigger("click");
    await vi.advanceTimersByTimeAsync(2000);
    expect(button.text()).toContain("Kopieren");
    expect(wrapper.get('[role="status"]').text()).toBe("");
  });

  it("shows an error toast when copying fails", async () => {
    copy.mockRejectedValueOnce(new Error("denied"));
    const wrapper = await render();
    await wrapper.get('[aria-label="Adresse für Bitcoin kopieren"]').trigger("click");
    await flushPromises();
    expect(createToastNotify).toHaveBeenCalledWith({
      status: "error",
      text: "Markier die Adresse und kopier sie von Hand.",
      title: "Kopieren ging nich",
    });
    expect(wrapper.get('[role="status"]').text()).toBe("");
  });

  it("hides the copy button without a clipboard", async () => {
    supported.value = false;
    const wrapper = await render();
    expect(wrapper.find(".copy").exists()).toBe(false);
  });

  it("opens one QR code at a time with the bare address", async () => {
    const renderSVG = vi.fn((value: string) => `<svg data-value="${value}"></svg>`);
    vi.doMock("uqr", () => ({ renderSVG }));
    const wrapper = await render();
    const [first, second] = wrapper.findAll(".qr-button button");
    await first!.trigger("click");
    await flushPromises();
    await vi.waitFor(() => expect(wrapper.findAll(".code")).toHaveLength(1));
    expect(renderSVG).toHaveBeenLastCalledWith(
      EVM,
      expect.objectContaining({ blackColor: "#000", border: 4, ecc: "M", whiteColor: "#fff" }),
    );
    expect(wrapper.text()).toContain("Netz: Ethereum oder eins der 2 weiteren Netze");
    await second!.trigger("click");
    await vi.waitFor(() => expect(renderSVG).toHaveBeenLastCalledWith(BITCOIN, expect.anything()));
    await flushPromises();
    expect(wrapper.findAll(".code")).toHaveLength(1);
    expect(first!.attributes("aria-expanded")).toBe("false");
    expect(second!.attributes("aria-expanded")).toBe("true");
    expect(wrapper.text()).toContain("Netz: Bitcoin");
    expect(trackEvent).toHaveBeenCalledWith("Donation", "show-qr", "Bitcoin");
    await second!.trigger("click");
    expect(wrapper.findAll(".code")).toHaveLength(0);
  });

  it("drops a code whose row was closed while the library loaded", async () => {
    const renderSVG = vi.fn(() => "<svg></svg>");
    vi.doMock("uqr", () => ({ renderSVG }));
    vi.resetModules();
    const wrapper = await render();
    const button = wrapper.findAll(".qr-button button")[0]!;
    // The second click lands before the import resolves.
    void button.trigger("click");
    await button.trigger("click");
    await flushPromises();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(renderSVG).not.toHaveBeenCalled();
    expect(wrapper.findAll(".code")).toHaveLength(0);
  });

  it("says so when the QR code cannot be built", async () => {
    vi.doMock("uqr", () => ({
      renderSVG: () => {
        throw new Error("boom");
      },
    }));
    vi.resetModules();
    const wrapper = await render();
    await wrapper.findAll(".qr-button button")[1]!.trigger("click");
    await vi.waitFor(() =>
      expect(wrapper.text()).toContain("Der QR-Code lässt sich gerade nicht anzeigen."),
    );
  });
});
