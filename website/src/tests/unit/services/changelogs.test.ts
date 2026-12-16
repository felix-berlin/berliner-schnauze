import { beforeEach, describe, expect, it, vi } from "vitest";

const { getPayload, find, findByID } = vi.hoisted(() => ({
  find: vi.fn(),
  findByID: vi.fn(),
  getPayload: vi.fn(),
}));
vi.mock("payload-app", () => ({ config: Promise.resolve({}), getPayload }));
vi.mock("astro:env/server", () => ({
  IMAGOR_HOST: "https://img.example",
  IMAGOR_SECRET: "geheim",
  PAYLOAD_SERVER_URL: "https://cms.example",
}));
vi.mock("astro:env/client", () => ({ SHOW_TEST_DATA: false }));

const text = (value: string) => ({
  detail: 0,
  format: 0,
  mode: "normal",
  style: "",
  text: value,
  type: "text",
  version: 1,
});
const node = (type: string, children: unknown[] = [], extra = {}) => ({
  children,
  direction: "ltr",
  format: "",
  indent: 0,
  type,
  version: 1,
  ...extra,
});
const content = {
  root: node("root", [
    node("paragraph", [text("Kurz gesagt.")]),
    { type: "horizontalrule", version: 1 },
    node("heading", [text("Suche")], { tag: "h2" }),
    node("list", [node("listitem", [text("schneller")], { value: 1 })], {
      listType: "bullet",
      start: 1,
      tag: "ul",
    }),
  ]),
};
const doc = (version: string, extra = {}) => ({
  content,
  description: "Kleinkram.",
  id: Number(version.replaceAll(".", "")),
  releaseDate: "2026-12-16T00:00:00.000Z",
  title: `Version ${version}`,
  version,
  ...extra,
});

beforeEach(() => {
  vi.resetModules();
  find.mockReset();
  findByID.mockReset();
  getPayload.mockReset().mockResolvedValue({ find, findByID });
});

describe("fetchAllChangelogs", () => {
  it("passes the populated title image with its focal point, and none for a bare id", async () => {
    const image = {
      alt: "Lupe über Karteikarten",
      focalX: 30,
      focalY: 60,
      id: 7,
      url: "/api/media/file/hero.png",
    };
    find.mockResolvedValue({
      docs: [doc("6.0.0", { heroImage: image }), doc("5.0.0", { heroImage: 7 })],
    });
    const { fetchAllChangelogs } = await import("@services/payload/changelogs.ts");
    const [six, five] = await fetchAllChangelogs();
    expect(six!.heroImage).toEqual({
      alt: "Lupe über Karteikarten",
      focalX: 30,
      focalY: 60,
      url: expect.stringMatching(/\/api\/media\/file\/hero\.png$/),
    });
    expect(five!.heroImage).toBeUndefined();
  });

  it("sorts numerically, newest first, and renders the rich text", async () => {
    find.mockResolvedValue({ docs: [doc("6.9.0"), doc("6.10.0"), doc("5.2.1")] });
    const { fetchAllChangelogs } = await import("@services/payload/changelogs.ts");
    const all = await fetchAllChangelogs();
    expect(all.map((c) => c.version)).toEqual(["6.10.0", "6.9.0", "5.2.1"]);
    expect(all[0]).toMatchObject({ releaseDate: "2026-12-16", slug: "6.10.0" });
    expect(all[0]!.lede).toBe("<p>Kurz gesagt.</p>");
    expect(all[0]!.html).not.toContain("<hr");
    expect(all[0]!.html).toContain("<h2");
    expect(all[0]!.html).toContain("<li");
    expect(all[0]!.tech).toBeNull();
    expect(find).toHaveBeenCalledWith(expect.objectContaining({ collection: "changelogs" }));
  });

  it("drops the version number from the stored title (SPEC G.1, until the field is clean)", async () => {
    find.mockResolvedValue({ docs: [doc("6.9.0", { title: "Version 6.9.0: Die Suche ist neu" })] });
    const { fetchAllChangelogs } = await import("@services/payload/changelogs.ts");
    expect((await fetchAllChangelogs())[0]!.title).toBe("Die Suche ist neu");
  });

  it("reads only what the public may see (published docs, access checked)", async () => {
    find.mockResolvedValue({ docs: [] });
    const { fetchAllChangelogs } = await import("@services/payload/changelogs.ts");
    await fetchAllChangelogs();
    const args = find.mock.calls[0]![0];
    expect(args).toMatchObject({ overrideAccess: false });
    expect(args.draft).toBeUndefined();
  });

  it("keeps an entry without text or description (empty html, null description)", async () => {
    find.mockResolvedValue({
      docs: [doc("6.9.0", { content: null, description: undefined })],
    });
    const { fetchAllChangelogs } = await import("@services/payload/changelogs.ts");
    expect(await fetchAllChangelogs()).toEqual([
      expect.objectContaining({ description: null, html: "", version: "6.9.0" }),
    ]);
  });

  it("splits off the technical section with its number of points", async () => {
    const withTech = {
      root: node("root", [
        ...content.root.children,
        node("heading", [text("Verbesserungen im Hintergrund")], { tag: "h2" }),
        node(
          "list",
          ["a", "b"].map((t, i) => node("listitem", [text(t)], { value: i + 1 })),
          { listType: "bullet", start: 1, tag: "ul" },
        ),
      ]),
    };
    find.mockResolvedValue({ docs: [doc("6.9.0", { content: withTech })] });
    const { fetchAllChangelogs } = await import("@services/payload/changelogs.ts");
    const [entry] = await fetchAllChangelogs();
    expect(entry!.tech?.count).toBe(2);
    expect(entry!.tech?.html).toContain("<li");
    expect(entry!.tech?.html).not.toContain("Verbesserungen im Hintergrund");
    expect(entry!.html).not.toContain("Verbesserungen im Hintergrund");
  });

  it("renders an uploaded image as a screenshot figure with caption, scaled via Imagor", async () => {
    const shot = {
      root: node("root", [
        {
          relationTo: "media",
          type: "upload",
          value: {
            alt: "Trefferliste",
            caption: "Die Trefferliste",
            id: 1,
            url: "/api/media/file/s.png",
          },
          version: 1,
        },
      ]),
    };
    find.mockResolvedValue({ docs: [doc("6.9.0", { content: shot })] });
    const { fetchAllChangelogs } = await import("@services/payload/changelogs.ts");
    const [entry] = await fetchAllChangelogs();
    expect(entry!.html).toMatch(
      /^<figure class="shot"><img src="https:\/\/img\.example\/[^"]+\/fit-in\/1280x0\//,
    );
    expect(entry!.html).toContain('alt="Trefferliste"');
    expect(entry!.html).toContain("<figcaption>Die Trefferliste</figcaption>");
  });

  it("escapes alt and caption, and drops an upload without populated media", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const upload = (value: unknown) => ({ relationTo: "media", type: "upload", value, version: 1 });
    const shot = {
      root: node("root", [
        upload({ alt: '"><script>', caption: "<b>x</b>", id: 1, url: "/api/media/file/s.png" }),
        upload(5),
      ]),
    };
    find.mockResolvedValue({ docs: [doc("6.9.0", { content: shot })] });
    const { fetchAllChangelogs } = await import("@services/payload/changelogs.ts");
    const [entry] = await fetchAllChangelogs();
    expect(entry!.html).toContain('alt="&quot;&gt;&lt;script&gt;"');
    expect(entry!.html).toContain("<figcaption>&lt;b&gt;x&lt;/b&gt;</figcaption>");
    expect(entry!.html.match(/<figure/g)).toHaveLength(1);
    expect(warn).toHaveBeenCalledOnce();
    // Uploads are only populated at depth 1.
    expect(find).toHaveBeenCalledWith(expect.objectContaining({ depth: 1 }));
    warn.mockRestore();
  });

  it("skips a draft without title", async () => {
    find.mockResolvedValue({ docs: [doc("6.9.0", { title: undefined })] });
    const { fetchAllChangelogs } = await import("@services/payload/changelogs.ts");
    expect(await fetchAllChangelogs()).toEqual([]);
  });

  it("throws when Payload fails instead of caching an empty list", async () => {
    find.mockRejectedValueOnce(new Error("db down")).mockResolvedValue({ docs: [doc("6.9.0")] });
    const { fetchAllChangelogs } = await import("@services/payload/changelogs.ts");
    await expect(fetchAllChangelogs()).rejects.toThrow("db down");
    expect(await fetchAllChangelogs()).toHaveLength(1);
  });
});

describe("fetchDraftChangelog", () => {
  it("reads the latest draft by id, errors disabled", async () => {
    findByID.mockResolvedValue(doc("6.11.0", { title: "Entwurf" }));
    const { fetchDraftChangelog } = await import("@services/payload/changelogs.ts");
    expect(await fetchDraftChangelog(6110)).toMatchObject({ slug: "6.11.0", title: "Entwurf" });
    expect(findByID).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "changelogs",
        disableErrors: true,
        draft: true,
        id: 6110,
      }),
    );
  });

  it("gives undefined for a missing doc or a draft without release date", async () => {
    const { fetchDraftChangelog } = await import("@services/payload/changelogs.ts");
    findByID.mockResolvedValueOnce(null);
    expect(await fetchDraftChangelog(1)).toBeUndefined();
    findByID.mockResolvedValueOnce(doc("6.11.0", { releaseDate: undefined }));
    expect(await fetchDraftChangelog(1)).toBeUndefined();
  });
});
