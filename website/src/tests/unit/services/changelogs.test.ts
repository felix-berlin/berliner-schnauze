import { beforeEach, describe, expect, it, vi } from "vitest";

const { getPayload, find } = vi.hoisted(() => ({
  find: vi.fn(),
  getPayload: vi.fn(),
}));
vi.mock("payload-app", () => ({ config: Promise.resolve({}), getPayload }));
vi.mock("astro:env/server", () => ({ PAYLOAD_SERVER_URL: "https://cms.example" }));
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
  getPayload.mockReset().mockResolvedValue({ find });
});

describe("fetchAllChangelogs", () => {
  it("sorts numerically, newest first, and renders the rich text", async () => {
    find.mockResolvedValue({ docs: [doc("6.9.0"), doc("6.10.0"), doc("5.2.1")] });
    const { fetchAllChangelogs } = await import("@services/payload/changelogs.ts");
    const all = await fetchAllChangelogs();
    expect(all.map((c) => c.version)).toEqual(["6.10.0", "6.9.0", "5.2.1"]);
    expect(all[0]).toMatchObject({ releaseDate: "2026-12-16", slug: "6.10.0" });
    expect(all[0]!.html).toContain("<hr");
    expect(all[0]!.html).toContain("<h2");
    expect(all[0]!.html).toContain("<li");
    expect(find).toHaveBeenCalledWith(expect.objectContaining({ collection: "changelogs" }));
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
