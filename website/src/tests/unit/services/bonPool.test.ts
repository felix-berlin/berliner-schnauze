import { beforeEach, describe, expect, it, vi } from "vitest";

const { find, getPayload } = vi.hoisted(() => ({ find: vi.fn(), getPayload: vi.fn() }));
vi.mock("payload-app", () => ({ config: Promise.resolve({}), getPayload }));
vi.mock("astro:env/server", () => ({ PAYLOAD_SERVER_URL: "https://cms.example" }));
vi.mock("astro:env/client", () => ({ SHOW_TEST_DATA: false }));

describe("loadPool", () => {
  beforeEach(() => {
    getPayload.mockResolvedValue({ find });
    find.mockResolvedValue({
      docs: [
        { berlinerisch: "Kiez", id: 1, slug: "kiez", translations: [{ translation: "Viertel" }] },
        { berlinerisch: "Ohne", id: 2, translations: [] },
        { berlinerisch: "Leer", id: 3, translations: [{ translation: "" }] },
        { berlinerisch: "", id: 4, translations: [{ translation: "x" }] },
        { berlinerisch: "Blank", id: 5, translations: [{ translation: "  " }] },
        { berlinerisch: "  ", id: 6, translations: [{ translation: "x" }] },
      ],
    });
  });

  it("keeps only words with a name and a translation, and adds the fake words", async () => {
    const { loadPool } = await import("@services/bonPool.ts");
    const { real, fake } = await loadPool();
    expect(real).toEqual([
      { id: "r1", isReal: true, slug: "kiez", translation: "Viertel", word: "Kiez" },
    ]);
    expect(fake.length).toBeGreaterThan(0);
    expect(fake[0]).toMatchObject({ category: "invented", id: "f0", isReal: false });
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({ collection: "words", depth: 0, pagination: false }),
    );
  });
});
