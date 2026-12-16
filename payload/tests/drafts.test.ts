import type { Payload } from "payload";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { getTestPayload } from "./helpers/payload";

/** What the site's `siteRead()` passes (website/src/services/payload.ts). */
const site = { overrideAccess: false, context: { siteRead: "published" } } as const;
const P = "drafts-test-";

let payload: Payload;
beforeAll(async () => {
  payload = await getTestPayload();
});
afterAll(async () => {
  for (const collection of ["words", "themen", "word-types", "pages"] as const)
    await payload.delete({ collection, trash: true, where: { slug: { like: P } } } as never);
});

const live = (collection: "themen" | "word-types" | "pages", data: Record<string, unknown>) =>
  payload.create({
    collection,
    data: { _status: "published", ...data },
    draft: false,
  } as never) as Promise<{ id: number }>;

describe("drafts of site content", () => {
  it("hides a draft change of a published thema from the site", async () => {
    const thema = await live("themen", { name: "Alt", slug: `${P}thema` });
    await payload.update({
      collection: "themen",
      id: thema.id,
      data: { name: "Neu" },
      draft: true,
    });
    const { docs } = await payload.find({
      collection: "themen",
      where: { id: { equals: thema.id } },
      ...site,
    });
    expect(docs.map((d) => d.name)).toEqual(["Alt"]);
  });

  it("hides a never-published thema from words populated for the site", async () => {
    const draft = await payload.create({
      collection: "themen",
      data: { name: "Geheim", slug: `${P}entwurf` } as never,
      draft: true,
    });
    const word = await payload.create({
      collection: "words",
      data: {
        berlinerisch: "Drafttest",
        slug: `${P}wort`,
        _status: "published",
        themen: [draft.id],
      } as never,
      draft: false,
    });
    const { docs } = await payload.find({
      collection: "words",
      depth: 1,
      where: { id: { equals: word.id } },
      ...site,
    });
    expect(JSON.stringify(docs[0]?.themen ?? [])).not.toContain("Geheim");
  });

  it("hides a draft change of a word type from the site", async () => {
    const type = await live("word-types", { name: "Alt", slug: `${P}typ` });
    await payload.update({
      collection: "word-types",
      id: type.id,
      data: { name: "Neu" },
      draft: true,
    });
    const word = await payload.create({
      collection: "words",
      data: {
        berlinerisch: "Typtest",
        slug: `${P}typwort`,
        _status: "published",
        wordTypes: [type.id],
      } as never,
      draft: false,
    });
    const { docs } = await payload.find({
      collection: "words",
      depth: 1,
      where: { id: { equals: word.id } },
      ...site,
    });
    expect(((docs[0]?.wordTypes ?? []) as { name: string }[]).map((t) => t.name)).toEqual(["Alt"]);
  });

  it("stamps publishedAt on a word's first publish and keeps it afterwards", async () => {
    const draft = await payload.create({
      collection: "words",
      data: { berlinerisch: "Neutest", slug: `${P}neu` } as never,
      draft: true,
    });
    expect(draft.publishedAt ?? null).toBeNull();
    const published = await payload.update({
      collection: "words",
      id: draft.id,
      data: { _status: "published" },
    });
    expect(published.publishedAt).toBeTruthy();
    const again = await payload.update({
      collection: "words",
      id: draft.id,
      data: { berlinerisch: "Neutest 2" },
    });
    expect(again.publishedAt).toBe(published.publishedAt);
  });

  it("hides a draft change of a legal page from the site", async () => {
    const page = await live("pages", { title: "Alt", slug: `${P}seite` });
    await payload.update({ collection: "pages", id: page.id, data: { title: "Neu" }, draft: true });
    const { docs } = await payload.find({
      collection: "pages",
      where: { id: { equals: page.id } },
      ...site,
    });
    expect(docs.map((d) => d.title)).toEqual(["Alt"]);
  });
});

describe("drafts of the editable globals", () => {
  const cases = [
    ["home", "intro"],
    ["word-page", "storyPrompt"],
  ] as const;

  it("keeps the site's global unchanged by a draft save, and shows it once published", async () => {
    for (const [slug, field] of cases) {
      // The site's own call (website/src/services/payload/site.ts).
      const siteValue = async () =>
        ((await payload.findGlobal({ slug, depth: 0 })) as unknown as Record<string, unknown>)[
          field
        ];
      await payload.updateGlobal({
        slug,
        data: { [field]: "Live {Wort}", _status: "published" } as never,
      });
      await payload.updateGlobal({
        slug,
        data: { [field]: "Entwurf {Wort}" } as never,
        draft: true,
      });
      expect({ slug, value: await siteValue() }).toEqual({ slug, value: "Live {Wort}" });
      await payload.updateGlobal({
        slug,
        data: { [field]: "Entwurf {Wort}", _status: "published" } as never,
      });
      expect({ slug, value: await siteValue() }).toEqual({ slug, value: "Entwurf {Wort}" });
    }
  });
});
