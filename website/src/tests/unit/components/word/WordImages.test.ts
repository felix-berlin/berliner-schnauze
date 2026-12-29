// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from "vitest";

import { createAstroRender } from "../../helpers";

vi.mock("@styles/components/_word-images.scss", () => ({}));

const image = (i: number, credit: string | null = null) => ({
  alt: `Bild ${i}`,
  credit,
  height: 600,
  src: `https://cms.example.com/${i}.jpg`,
  width: 800,
});

describe("WordImages.astro", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;

  beforeAll(async () => {
    const { default: WordImages } = await import("@components/word/WordImages.astro");
    render = await createAstroRender(WordImages);
  }, 30_000);

  it("renders one figure without a counter for a single image", async () => {
    const result = await render({ images: [image(1)] });
    expect(result.match(/<figure/g)).toHaveLength(1);
    expect(result).not.toContain('class="count"');
    expect(result).toContain('aria-label="Bild 1 von 1: Bild 1"');
  });

  it("shows only the first image with the counter 1 von n, opening the lightbox at 0 (wortseite-v22 SPEC §4.5)", async () => {
    const result = await render({ images: [image(1), image(2), image(3)] });
    expect(result.match(/<img/g)).toHaveLength(1);
    expect(result).toContain("cms.example.com/1.jpg");
    expect(result).not.toContain("2.jpg");
    expect(result).toMatch(/<span class="count" aria-hidden="true">1 von 3<\/span>/);
    expect(result).toContain('aria-label="Bild 1 von 3: Bild 1"');
    expect(result).toContain('data-lightbox-index="0"');
    expect(result).toMatch(/<img[^>]*\salt(=""|\s)/);
  });

  it("shows the credit of the first image as caption, and no caption without credit", async () => {
    const html = await render({ images: [image(1, "Foto: A, CC BY"), image(2)] });
    expect(html).toMatch(/<figcaption[^>]*>\s*Foto: A, CC BY\s*<\/figcaption>/);
    expect(await render({ images: [image(1), image(2, "B")] })).not.toContain("<figcaption");
  });

  it("renders nothing without images", async () => {
    expect((await render({ images: [] })).trim()).toBe("");
  });
});
