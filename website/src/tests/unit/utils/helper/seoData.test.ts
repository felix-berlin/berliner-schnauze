import { describe, expect, it, vi } from "vitest";

vi.mock("astro:env/client", () => ({
  SITE_NAME: "Berliner Schnauze",
  SITE_URL: "https://berliner-schnauze.wtf",
}));

import { seoData } from "@utils/helpers";

describe("seoData", () => {
  it("returns the title from data", () => {
    const result = seoData({ title: "Mein Titel" });
    expect(result.title).toBe("Mein Titel");
  });

  it("sets opengraphSiteName to SITE_NAME", () => {
    const result = seoData({ title: "Test" });
    expect(result.seo.opengraphSiteName).toBe("Berliner Schnauze");
  });

  it("spreads existing seo fields from data", () => {
    const result = seoData({
      seo: { opengraphDescription: "Eine Beschreibung" },
      title: "Test",
    });
    expect(result.seo.opengraphDescription).toBe("Eine Beschreibung");
  });
});
