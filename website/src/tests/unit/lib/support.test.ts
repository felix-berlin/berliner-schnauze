import {
  addressGroups,
  euro,
  mainPlatform,
  paypalHref,
  projectedCosts,
  sinceSuffix,
  startedMonths,
} from "@lib/support.ts";
import { toSupportContent } from "@services/payload/supportPage.ts";
import { describe, expect, it, vi } from "vitest";

vi.mock("@services/payload.ts", () => ({
  getPayloadClient: vi.fn(),
  sizedImage: (media?: { height?: number; url?: string; width?: number } | null) =>
    media?.url && media.width && media.height
      ? { height: media.height, url: media.url, width: media.width }
      : undefined,
}));

const paypal = { link: "https://paypal.me/x", name: "PayPal" };
const kofi = { link: "https://ko-fi.com/x", name: "Ko-fi" };

describe("main button", () => {
  it("is PayPal by host unless another platform is marked", () => {
    expect(mainPlatform([kofi, { ...paypal, name: "Irgendwat" }])?.link).toBe(paypal.link);
    expect(mainPlatform([paypal, { ...kofi, primary: true }])?.name).toBe("Ko-fi");
    expect(mainPlatform([kofi])).toBeUndefined();
    expect(mainPlatform([{ link: "kein link", name: "PayPal" }])).toBeUndefined();
  });

  it("appends amount and currency to the PayPal link", () => {
    expect(paypalHref("https://paypal.me/x/", 4)).toBe("https://paypal.me/x/4EUR");
    expect(paypalHref("https://paypal.me/x")).toBe("https://paypal.me/x");
  });
});

describe("costs and hours", () => {
  const costs = [{ amount: 12 }, { amount: 3.5 }, { amount: 4.5 }];

  it("counts started months and rounds the projection to 10 €", () => {
    expect(startedMonths("2022-01-22", new Date("2026-12-01T00:00:00Z"))).toBe(60);
    expect(projectedCosts(costs, 60)).toBe(1200);
    expect(projectedCosts([{ amount: 3.4 }], 2)).toBe(10);
    expect(euro(3.5)).toBe("3,50");
  });

  it("names the Wakapi start only when it is plausible", () => {
    expect(sinceSuffix("2022-10-28")).toBe(" seit Oktober 2022");
    expect(sinceSuffix("2021-12-31")).toBe("");
    expect(sinceSuffix(undefined)).toBe("");
  });
});

describe("addressGroups", () => {
  it.each(["0x4A21A332cAc9809dBCAdcD4CeDD43fdF32661eeE", "TRwwuT7924VxDNzDcVj7TRz9kpgtyAb2C3"])(
    "joins back to %s",
    (address) => {
      expect(addressGroups(address).join("")).toBe(address);
    },
  );

  it("lets 0x stand on its own", () => {
    expect(addressGroups("0x4A21A332")).toEqual(["0x", "4A21", "A332"]);
  });
});

describe("toSupportContent", () => {
  it("fills empty fields with the SPEC texts but invents no costs or images", () => {
    const content = toSupportContent({ title: "  " });
    expect(content.texts.title).toBe("Haste ma ’nen Euro?");
    expect(content.amounts.map((a) => a.amount)).toEqual([1, 4, 20]);
    expect(content.amounts.find((a) => a.preselected)?.amount).toBe(4);
    expect(content.faqs).toHaveLength(4);
    expect(content.projectStart).toBe("2022-01-22");
    expect(content.costs).toEqual([]);
    expect(content.portrait).toBeUndefined();
  });

  it("prefers what the CMS holds", () => {
    const content = toSupportContent({
      costs: [{ amount: 2, label: "Server" }],
      imagePortrait: { height: 500, url: "https://cms.example/a.png", width: 400 } as never,
      title: "Eigener Titel",
    });
    expect(content.texts.title).toBe("Eigener Titel");
    expect(content.costs).toEqual([{ amount: 2, label: "Server" }]);
    expect(content.portrait).toEqual({
      height: 500,
      url: "https://cms.example/a.png",
      width: 400,
    });
  });
});

describe("paypalHref with a query", () => {
  it("puts the amount into the path", () => {
    expect(paypalHref("https://paypal.me/x/?locale.x=de_DE", 4)).toBe(
      "https://paypal.me/x/4EUR?locale.x=de_DE",
    );
  });
});

describe("support content from the CMS", () => {
  it("takes over amounts and questions", () => {
    const content = toSupportContent({
      amounts: [{ amount: 7, name: "Sieben" }],
      faqs: [{ answer: "Nein.", question: "Frage?" }],
    });
    expect(content.amounts).toEqual([{ amount: 7, name: "Sieben", preselected: false }]);
    expect(content.faqs).toEqual([{ answer: "Nein.", question: "Frage?" }]);
  });
});
