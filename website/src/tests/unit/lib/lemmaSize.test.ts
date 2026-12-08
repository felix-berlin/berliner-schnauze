import { lemmaLayout, softHyphenate } from "@lib/lemmaSize.ts";
import { describe, expect, it } from "vitest";

const of = (n: number) => "a".repeat(n);

describe("lemmaLayout", () => {
  it("steps the size at 12/13, 20/21 and 36/37 characters", () => {
    expect(lemmaLayout(of(12)).size).toBe("xs");
    expect(lemmaLayout(of(13)).size).toBe("s");
    expect(lemmaLayout(of(20)).size).toBe("s");
    expect(lemmaLayout(of(21)).size).toBe("m");
    expect(lemmaLayout(of(36)).size).toBe("m");
  });

  it("keeps a single word of 37 characters without a comma at size m, no idiom", () => {
    expect(lemmaLayout(of(37))).toEqual({ size: "m" });
  });

  it("does not take a comma as an idiom up to 36 characters", () => {
    expect(lemmaLayout("Eins, zwei, drei, vier, fuenf, sechs")).toEqual({ size: "m" });
  });

  it("splits an idiom longer than 36 characters at the first comma, the comma stays with the head", () => {
    expect(
      lemmaLayout("Veilchenbukett, hast wol lange keen Veilchenbukett unter de Nese jehatt"),
    ).toEqual({
      idiom: {
        head: "Veilchenbukett,",
        rest: "hast wol lange keen Veilchenbukett unter de Nese jehatt",
      },
      size: "l",
    });
    expect(lemmaLayout("Eins, zwei, drei, vier, fuenf, sechs, sieben").idiom?.head).toBe("Eins,");
  });
});

describe("softHyphenate", () => {
  const SHY = "­";

  it("puts a soft hyphen at the compound boundary of the stored decomposition", () => {
    expect(softHyphenate("Bierpinsel", ["bier", "pinsel"])).toBe(`Bier${SHY}pinsel`);
  });

  it("leaves the word alone without a decomposition or when it does not fit the word", () => {
    expect(softHyphenate("Bierpinsel", undefined)).toBe("Bierpinsel");
    expect(softHyphenate("Bierpinsel", [])).toBe("Bierpinsel");
    expect(softHyphenate("Bierpinsel", ["bier", "tuch"])).toBe("Bierpinsel");
  });
});
