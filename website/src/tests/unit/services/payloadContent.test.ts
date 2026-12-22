import type { Post } from "payload-app";

import { beforeEach, describe, expect, it, vi } from "vitest";

const { getPayload, find } = vi.hoisted(() => ({
  find: vi.fn(),
  getPayload: vi.fn(),
}));
vi.mock("payload-app", () => ({ config: Promise.resolve({}), getPayload }));
vi.mock("astro:env/server", () => ({ PAYLOAD_SERVER_URL: "https://cms.example" }));
vi.mock("astro:env/client", () => ({ SHOW_TEST_DATA: false }));

const text = (value: string, format = 0) => ({
  detail: 0,
  format,
  mode: "normal",
  style: "",
  text: value,
  type: "text",
  version: 1,
});
const para = (...children: unknown[]) => ({
  children,
  direction: "ltr",
  format: "",
  indent: 0,
  textFormat: 0,
  type: "paragraph",
  version: 1,
});
const quote = (...children: unknown[]) => ({
  children,
  direction: "ltr",
  format: "",
  indent: 0,
  type: "quote",
  version: 1,
});
const upload = (value: unknown) => ({
  fields: null,
  format: "",
  relationTo: "media",
  type: "upload",
  value,
  version: 3,
});
type PostContent = NonNullable<Post["content"]>;
const state = (...children: PostContent["root"]["children"]): PostContent => ({
  root: { children, direction: "ltr", format: "", indent: 0, type: "root", version: 1 },
});
const img = {
  alt: "Ein Bild",
  height: 900,
  id: 3,
  mimeType: "image/png",
  url: "/api/media/file/bild.png",
  width: 1600,
};

beforeEach(() => {
  vi.resetModules();
  find.mockReset();
  getPayload.mockReset().mockResolvedValue({ find });
});

describe("toPostBlocks", () => {
  it("makes one html block per node and each image a media block", async () => {
    const { toPostBlocks } = await import("@services/payload/posts.ts");
    const blocks = toPostBlocks(
      state(para(text("eins")), upload(img), para(text("zwei")), quote(text("Zitat", 1))),
    );
    expect(blocks).toEqual([
      "<p>eins</p>",
      { ...img, descriptionHtml: null, url: "https://cms.example/api/media/file/bild.png" },
      "<p>zwei</p>",
      "<blockquote><p><strong>Zitat</strong></p></blockquote>",
    ]);
  });

  it("keeps consecutive nodes as separate blocks (one margin note per paragraph)", async () => {
    const { toPostBlocks } = await import("@services/payload/posts.ts");
    expect(toPostBlocks(state(para(text("a")), para(text("b"))))).toEqual(["<p>a</p>", "<p>b</p>"]);
  });

  it("drops uploads that are not populated images", async () => {
    const { toPostBlocks } = await import("@services/payload/posts.ts");
    expect(toPostBlocks(state(upload(7), upload({ ...img, mimeType: "audio/mpeg" })))).toEqual([]);
  });

  it("decorates links per node: affiliate label and word links (magazin SPEC F)", async () => {
    const { toPostBlocks } = await import("@services/payload/posts.ts");
    const link = (url: string, sponsored: boolean, label: string) => ({
      children: [text(label)],
      direction: "ltr",
      fields: { linkType: "custom", newTab: false, sponsored, url },
      format: "",
      indent: 0,
      type: "link",
      version: 3,
    });
    const [block] = toPostBlocks(
      state(para(link("https://amzn.to/1", true, "Buch"), link("/wort/kiez", false, "Kiez"))),
    );
    expect(block).toContain(
      'rel="sponsored nofollow" target="_blank" aria-describedby="anzeige">Buch<svg',
    );
    expect(block).toContain('<span class="ad-tag">Anzeige</span>');
    expect(block).toContain('<a href="/wort/kiez" data-word="kiez">Kiez</a>');
  });

  it.each([[null], [undefined]])("returns no blocks for %s", async (value) => {
    const { toPostBlocks } = await import("@services/payload/posts.ts");
    expect(toPostBlocks(value)).toEqual([]);
  });
});

describe("readingTime", () => {
  it("counts 200 words a minute, rounded up, ignoring tags and images", async () => {
    const { readingTime } = await import("@services/payload/posts.ts");
    expect(readingTime([`<p>${"wort ".repeat(200)}</p>`])).toBe(1);
    expect(readingTime([`<p>${"wort ".repeat(201)}</p>`, { ...img, descriptionHtml: null }])).toBe(
      2,
    );
  });

  it("is at least one minute", async () => {
    const { readingTime } = await import("@services/payload/posts.ts");
    expect(readingTime([])).toBe(1);
  });
});

describe("fetchAllPosts", () => {
  const post = {
    content: state(para(text("Wort ".repeat(450)))),
    contentModifiedAt: "2026-02-03T04:05:06.000Z",
    excerpt: "Kurz & gut",
    featuredImage: { alt: "Titel", id: 9, url: "/api/media/file/titel.png" },
    id: 5,
    meta: { description: "Meta", nofollow: false, noindex: false, title: "SEO Titel" },
    publishedAt: "2025-05-01T08:00:00.000Z",
    slug: "kiezdeutsch",
    title: "Kiezdeutsch",
  };

  it("maps a post to the Payload fields the magazine pages read", async () => {
    find.mockResolvedValue({ docs: [post] });
    const { fetchAllPosts } = await import("@services/payload/posts.ts");
    const [node] = await fetchAllPosts();
    expect(node).toMatchObject({
      contentModifiedAt: "2026-02-03T04:05:06.000Z",
      excerpt: "Kurz & gut",
      featuredImage: { alt: "Titel", url: "https://cms.example/api/media/file/titel.png" },
      meta: { description: "Meta", title: "SEO Titel" },
      publishedAt: "2025-05-01T08:00:00.000Z",
      readingTime: 3,
      slug: "kiezdeutsch",
      title: "Kiezdeutsch",
    });
    expect(node?.blocks).toHaveLength(1);
  });

  it("has no featured image when the media is not populated", async () => {
    find.mockResolvedValue({ docs: [{ ...post, featuredImage: 9 }] });
    const { fetchAllPosts } = await import("@services/payload/posts.ts");
    expect((await fetchAllPosts())[0]!.featuredImage).toBeNull();
  });

  it("asks for published posts, newest first, and does not cache a failure", async () => {
    find.mockRejectedValueOnce(new Error("db down")).mockResolvedValue({ docs: [post] });
    const { fetchAllPosts } = await import("@services/payload/posts.ts");
    await expect(fetchAllPosts()).rejects.toThrow("db down");
    await fetchAllPosts();
    expect(find).toHaveBeenLastCalledWith(
      expect.objectContaining({
        collection: "posts",
        context: { siteRead: "published" },
        overrideAccess: false,
        sort: "-publishedAt",
      }),
    );
  });

  it("drops posts without a slug", async () => {
    find.mockResolvedValue({ docs: [post, { ...post, id: 6, slug: null }] });
    const { fetchAllPosts } = await import("@services/payload/posts.ts");
    expect((await fetchAllPosts()).map((p) => p.slug)).toEqual(["kiezdeutsch"]);
  });
});

describe("fetchDraftPost", () => {
  it("is undefined for a missing doc and maps a found draft", async () => {
    const findByID = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        content: state(para(text("Hallo"))),
        id: 5,
        publishedAt: "2025-05-01T08:00:00.000Z",
        slug: "entwurf",
        title: "Entwurf",
      });
    getPayload.mockResolvedValue({ find, findByID });
    const { fetchDraftPost } = await import("@services/payload/posts.ts");
    expect(await fetchDraftPost(5)).toBeUndefined();
    expect((await fetchDraftPost(5))?.slug).toBe("entwurf");
    expect(findByID).toHaveBeenCalledWith(expect.objectContaining({ draft: true, id: 5 }));
  });
});

describe("fetchAllThemen", () => {
  const thema = (id: number, name: string, slug: string | null) => ({
    description: null,
    id,
    meta: null,
    name,
    slug,
  });

  // public words as fetchAllWords loads them: themen populated
  const word = (id: number, themen: number[] | null) => ({
    berlinerisch: `w${id}`,
    createdAt: "2026-01-01",
    id,
    slug: `w${id}`,
    themen: themen?.map((t) => ({ id: t, name: `t${t}`, slug: `t${t}` })) ?? null,
    updatedAt: "2026-01-01",
  });

  it("maps themen with their public word count and meta, sorted by name (de)", async () => {
    find.mockImplementation(({ collection }: { collection: string }) =>
      Promise.resolve(
        collection === "themen"
          ? {
              docs: [
                thema(3, "Zoo", "zoo"),
                {
                  ...thema(2, "Essen & Trinken", "essen"),
                  description: "Kulinarisches",
                  meta: { image: { id: 1, url: "/api/media/file/e.png" }, title: "Essen" },
                },
                thema(4, "Ohne Slug", null),
              ],
            }
          : { docs: [word(1, [2, 3]), word(2, [2]), word(3, null)] },
      ),
    );
    const { fetchAllThemen } = await import("@services/payload/themen.ts");
    expect(await fetchAllThemen()).toMatchObject([
      {
        count: 2,
        description: "Kulinarisches",
        // the plugin meta group as stored: the page maps it with metaToSeo
        meta: { image: { id: 1, url: "/api/media/file/e.png" }, title: "Essen" },
        name: "Essen & Trinken",
        slug: "essen",
      },
      { count: 1, name: "Zoo", slug: "zoo" },
    ]);
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "words",
        context: { siteRead: "published" },
        overrideAccess: false,
      }),
    );
  });
});

describe("fetchPageBySlug", () => {
  it("renders the content as html and keeps the meta group", async () => {
    find.mockResolvedValue({
      docs: [
        {
          content: state(para(text("Anschrift"))),
          id: 1,
          meta: { noindex: true, title: "Impressum" },
          slug: "impressum",
          title: "Impressum",
        },
      ],
    });
    const { fetchPageBySlug } = await import("@services/payload/pages.ts");
    expect(await fetchPageBySlug("impressum")).toMatchObject({
      contentHtml: "<p>Anschrift</p>",
      meta: { noindex: true, title: "Impressum" },
      slug: "impressum",
      title: "Impressum",
    });
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({ collection: "pages", where: { slug: { equals: "impressum" } } }),
    );
  });

  it("gives the image an absolute url, and none when the media is not populated", async () => {
    const { fetchPageBySlug } = await import("@services/payload/pages.ts");
    const page = (image: unknown) => ({ docs: [{ content: state(), id: 1, image }] });
    find.mockResolvedValue(page({ id: 2, url: "/api/media/file/a.png" }));
    expect((await fetchPageBySlug("impressum"))?.image?.url).toMatch(/^https?:\/\/.+a\.png$/);
    find.mockResolvedValue(page(2));
    expect((await fetchPageBySlug("impressum"))?.image).toBeUndefined();
  });
});
