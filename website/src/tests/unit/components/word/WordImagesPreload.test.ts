// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from "vitest";

import { createAstroRender } from "../../helpers";

vi.mock("@styles/components/_word-images.scss", () => ({}));

// The container has no Imagor service, so getImage yields no srcset; this file fakes one to cover the preload link.
const { getImage } = vi.hoisted(() => ({ getImage: vi.fn() }));
vi.mock("astro:assets", async (importOriginal) => ({
  ...(await importOriginal<typeof import("astro:assets")>()),
  getImage,
}));

const image = (i: number) => ({
  alt: `Bild ${i}`,
  credit: null,
  height: 600,
  src: `https://cms.example.com/${i}.jpg`,
  width: 800,
});

describe("WordImages.astro preload", () => {
  let render: (props: Record<string, unknown>) => Promise<string>;

  beforeAll(async () => {
    const { default: WordImages } = await import("@components/word/WordImages.astro");
    render = await createAstroRender(WordImages);
  }, 30_000);

  it("preloads the first image on every viewport (one copy only)", async () => {
    getImage.mockResolvedValue({ srcSet: { attribute: "/a.webp 320w, /b.webp 480w" } });
    const html = await render({ images: [image(1), image(2)] });
    expect(html.match(/rel="preload"/g)).toHaveLength(1);
    expect(html).toContain('imagesrcset="/a.webp 320w, /b.webp 480w"');
    expect(html).not.toContain("media=");
    expect(html).toContain('imagesizes="(max-width: 807px) calc(100vw - 32px), 360px"');
    expect(getImage).toHaveBeenLastCalledWith(
      expect.objectContaining({
        src: "https://cms.example.com/1.jpg",
        widths: [320, 480, 640, 800],
      }),
    );
  });

  it("emits no preload link when the image service returns no srcset", async () => {
    getImage.mockResolvedValue({ srcSet: { attribute: "" } });
    expect(await render({ images: [image(1)] })).not.toContain('rel="preload"');
  });
});
