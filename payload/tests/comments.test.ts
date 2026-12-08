import type { Payload } from "payload";

import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { resetMailCap } from "../src/lib/notifyEditors";
import { getTestPayload } from "./helpers/payload";

const slugs = ["comments-test-wort", "comments-test-andere"];
let payload: Payload;
let wordId: number;
let otherWordId: number;

const editor = { id: 1, collection: "users", email: "editor@test.local" } as never;
const mails = () => {
  resetMailCap();
  process.env.SUGGEST_MAIL_TO = "redaktion@example.com";
  return vi.spyOn(payload, "sendEmail").mockResolvedValue(undefined);
};
const make = (data: Record<string, unknown> = {}, wId = wordId) =>
  payload.create({
    collection: "comments",
    data: { word: wId, text: "kiek ma", authorName: "Icke", ...data } as never,
  });

beforeAll(async () => {
  payload = await getTestPayload();
  const old = await payload.find({
    collection: "words",
    where: { slug: { in: slugs } },
    pagination: false,
    depth: 0,
    draft: true,
  });
  await payload.delete({
    collection: "comments",
    where: { word: { in: old.docs.map((d) => d.id) } },
  });
  await payload.delete({
    collection: "words",
    where: { slug: { in: ["comments-test-wort", "comments-test-andere"] } },
  });
  const w = await payload.create({
    collection: "words",
    data: { berlinerisch: "Kommentartest", slug: "comments-test-wort", _status: "published" },
  });
  const o = await payload.create({
    collection: "words",
    data: { berlinerisch: "Kommentartest2", slug: "comments-test-andere", _status: "published" },
  });
  wordId = w.id;
  otherWordId = o.id;
}, 60_000);

afterEach(async () => {
  vi.restoreAllMocks();
  delete process.env.SUGGEST_MAIL_TO;
  await payload.delete({ collection: "comments", where: { word: { in: [wordId, otherWordId] } } });
});

afterAll(async () => {
  await payload.delete({ collection: "words", where: { id: { in: [wordId, otherWordId] } } });
});

describe("comments", () => {
  it("creates published comment and mails", async () => {
    const send = mails();
    const c = await make();
    expect(c.status).toBe("published");
    expect(send).toHaveBeenCalledOnce();
    const mail = send.mock.calls[0]![0] as { text: string };
    expect(mail.text).toContain(`/admin/collections/comments/${c.id}`);
    expect(mail.text).toContain("Wort: Kommentartest – ");
    expect(mail.text).toContain("/wort/comments-test-wort");
  });

  it("holds a comment with a link", async () => {
    const send = mails();
    const c = await make({ text: "kiek ma www.spam.de" });
    expect(c.status).toBe("pending");
    expect((send.mock.calls[0]![0] as { subject: string }).subject).toContain(
      "wartet auf Freigabe",
    );
  });

  it("holds a site comment created with context.review (Jeschichten)", async () => {
    mails();
    const c = await payload.create({
      collection: "comments",
      context: { review: true },
      data: { word: wordId, text: "Ne kurze Jeschichte" } as never,
    });
    expect(c.status).toBe("pending");
  });

  it("keeps a link-free create without context.review published", async () => {
    mails();
    expect((await make({ text: "Ne kurze Jeschichte" })).status).toBe("published");
  });

  it("holds a comment with a link in the name", async () => {
    mails();
    expect((await make({ authorName: "casino-bonus.com" })).status).toBe("pending");
  });

  it("keeps a self-deleted comment deleted even with a link in the stored name", async () => {
    const send = mails();
    const c = await make({ authorName: "casino-bonus.com" });
    send.mockClear();
    const d = await payload.update({
      collection: "comments",
      id: c.id,
      data: { authorName: null, status: "deleted", text: "[gelöscht]" } as never,
    });
    expect(d.status).toBe("deleted");
    expect(d.editedAt ?? null).toBeNull();
    expect(send).not.toHaveBeenCalled();
  });

  it("re-parents a reply to a reply", async () => {
    mails();
    const a = await make();
    const b = await make({ parent: a.id });
    const c = await make({ parent: b.id });
    expect(typeof c.parent === "object" ? c.parent?.id : c.parent).toBe(a.id);
  });

  it("rejects a parent from another word", async () => {
    mails();
    const a = await make({}, otherWordId);
    await expect(make({ parent: a.id })).rejects.toMatchObject({
      name: "ValidationError",
      message: expect.stringContaining("parent"),
    });
  });

  it("counts votes", async () => {
    mails();
    const c = await make();
    for (const [visitor, value] of [
      ["v1", 1],
      ["v2", 1],
      ["v3", -1],
    ] as const) {
      await payload.create({
        collection: "comment-votes",
        data: { comment: c.id, visitor, value },
      });
    }
    const r = await payload.findByID({ collection: "comments", id: c.id });
    expect([r.upvotes, r.downvotes, r.score]).toEqual([2, 1, 1]);
  });

  it("counts concurrent votes and reports without losing one (row lock, no deadlock)", async () => {
    mails();
    const c = await make();
    const visitors = Array.from({ length: 8 }, (_, i) => `race-${i}`);
    await Promise.all([
      ...visitors.map((visitor) =>
        payload.create({ collection: "comment-votes", data: { comment: c.id, visitor, value: 1 } }),
      ),
      ...visitors
        .slice(0, 2)
        .map((visitor) =>
          payload.create({ collection: "comment-reports", data: { comment: c.id, visitor } }),
        ),
    ]);
    const r = await payload.findByID({ collection: "comments", id: c.id });
    expect([r.upvotes, r.score, r.reportCount]).toEqual([8, 8, 2]);
  });

  it("unique vote per visitor", async () => {
    mails();
    const c = await make();
    await payload.create({
      collection: "comment-votes",
      data: { comment: c.id, visitor: "v1", value: 1 },
    });
    await expect(
      payload.create({
        collection: "comment-votes",
        data: { comment: c.id, visitor: "v1", value: -1 },
      }),
    ).rejects.toThrow();
  });

  it("duplicate vote/report throws a ValidationError with the unique field path", async () => {
    mails();
    const c = await make();
    const data = { comment: c.id, visitor: "dup", value: 1 };
    await payload.create({ collection: "comment-votes", data });
    await payload.create({
      collection: "comment-reports",
      data: { comment: c.id, visitor: "dup" },
    });
    for (const [collection, d] of [
      ["comment-votes", data],
      ["comment-reports", { comment: c.id, visitor: "dup" }],
    ] as const) {
      const err = await payload.create({ collection, data: d } as never).catch((e) => e);
      expect(err.name).toBe("ValidationError");
      expect(err.data.errors[0].path).toBe("comment_id, visitor");
    }
  });

  it("auto-hides at threshold", async () => {
    const send = mails();
    const c = await make();
    for (const v of ["r1", "r2", "r3"])
      await payload.create({ collection: "comment-reports", data: { comment: c.id, visitor: v } });
    const r = await payload.findByID({ collection: "comments", id: c.id });
    expect(r.status).toBe("hidden");
    expect(r.reportCount).toBe(3);
    const subjects = send.mock.calls.map((x) => (x[0] as { subject: string }).subject);
    expect(subjects.some((s) => s.includes("automatisch ausgeblendet"))).toBe(true);
    expect(subjects.some((s) => s.includes("gemeldet"))).toBe(true);
  });

  it("release marks reviewed and stays visible", async () => {
    mails();
    const c = await make();
    for (const v of ["r1", "r2", "r3"])
      await payload.create({ collection: "comment-reports", data: { comment: c.id, visitor: v } });
    const rel = await payload.update({
      collection: "comments",
      id: c.id,
      data: { status: "published" },
      user: editor,
    });
    expect(rel.reviewed).toBe(true);
    await payload.create({ collection: "comment-reports", data: { comment: c.id, visitor: "r4" } });
    const r = await payload.findByID({ collection: "comments", id: c.id });
    expect(r.status).toBe("published");
    expect(r.reportCount).toBe(4);
  });

  it("editor update does not apply link hold", async () => {
    mails();
    const c = await make();
    const u = await payload.update({
      collection: "comments",
      id: c.id,
      data: { text: "siehe www.spam.de" },
      user: editor,
    });
    expect(u.status).toBe("published");
  });

  it("deletes votes, reports and replies with the comment", async () => {
    mails();
    const c = await make();
    const reply = await make({ parent: c.id });
    await payload.create({
      collection: "comment-votes",
      data: { comment: c.id, visitor: "v1", value: 1 },
    });
    await payload.create({ collection: "comment-reports", data: { comment: c.id, visitor: "r1" } });
    await payload.delete({ collection: "comments", id: c.id });
    expect(
      (await payload.count({ collection: "comments", where: { id: { in: [c.id, reply.id] } } }))
        .totalDocs,
    ).toBe(0);
    for (const collection of ["comment-votes", "comment-reports"] as const) {
      expect(
        (await payload.count({ collection, where: { comment: { equals: c.id } } })).totalDocs,
      ).toBe(0);
    }
  });

  it("a site edit that adds a link is held and mailed once", async () => {
    const c = await make();
    const send = mails();
    const u = await payload.update({
      collection: "comments",
      id: c.id,
      data: { text: "kiek www.spam.de" },
    });
    expect(u.status).toBe("pending");
    expect(u.editedAt).toBeTruthy();
    expect(send).toHaveBeenCalledOnce();
    expect((send.mock.calls[0]![0] as { subject: string }).subject).toContain(
      "wartet auf Freigabe",
    );
  });

  it("voting sends no mail", async () => {
    const send = mails();
    const c = await make();
    for (const v of ["v1", "v2", "v3"])
      await payload.create({
        collection: "comment-votes",
        data: { comment: c.id, visitor: v, value: 1 },
      });
    expect(send).toHaveBeenCalledOnce();
  });

  it("auto-hide sends exactly one hide mail", async () => {
    const send = mails();
    const c = await make();
    for (const v of ["r1", "r2", "r3"])
      await payload.create({ collection: "comment-reports", data: { comment: c.id, visitor: v } });
    const subjects = send.mock.calls.map((x) => (x[0] as { subject: string }).subject);
    expect(subjects.filter((s) => s.includes("automatisch ausgeblendet"))).toHaveLength(1);
    expect(subjects.filter((s) => s.includes("gemeldet"))).toHaveLength(3);
  });

  it("deleting a word removes its comments, replies, votes and reports", async () => {
    mails();
    const w = await payload.create({
      collection: "words",
      data: { berlinerisch: "Loeschtest", slug: "comments-test-loesch", _status: "published" },
    });
    const c = await make({}, w.id);
    const r = await make({ parent: c.id }, w.id);
    await payload.create({
      collection: "comment-votes",
      data: { comment: c.id, visitor: "v1", value: 1 },
    });
    await payload.create({ collection: "comment-reports", data: { comment: c.id, visitor: "r1" } });
    await payload.delete({ collection: "words", id: w.id });
    expect(
      (await payload.count({ collection: "comments", where: { id: { in: [c.id, r.id] } } }))
        .totalDocs,
    ).toBe(0);
    for (const collection of ["comment-votes", "comment-reports"] as const) {
      expect(
        (await payload.count({ collection, where: { comment: { equals: c.id } } })).totalDocs,
      ).toBe(0);
    }
  });
});

describe("featured comments", () => {
  it("does not feature a reply", async () => {
    const parent = await make();
    await expect(make({ featured: true, parent: parent.id })).rejects.toThrow(
      /field is invalid: featured/,
    );
  });

  it("allows one published featured comment per word", async () => {
    const first = await make({ featured: true });
    await expect(make({ featured: true })).rejects.toThrow(/field is invalid: featured/);
    // another word is unaffected
    await make({ featured: true }, otherWordId);
    await payload.update({ collection: "comments", id: first.id, data: { featured: false } });
    expect((await make({ featured: true })).featured).toBe(true);
  });

  it("ignores hidden featured comments", async () => {
    const first = await make({ featured: true });
    await payload.update({ collection: "comments", id: first.id, data: { status: "hidden" } });
    expect((await make({ featured: true })).featured).toBe(true);
  });

  it("checks the resulting state when a featured row is republished", async () => {
    // anonymous creates are always published, so hide the first featured row afterwards
    const held = await make({ featured: true });
    await payload.update({ collection: "comments", id: held.id, data: { status: "hidden" } });
    await make({ featured: true });
    expect(held.featured).toBe(true);
    await expect(
      payload.update({ collection: "comments", id: held.id, data: { status: "published" } }),
    ).rejects.toThrow(/field is invalid: featured/);
  });
});

describe("operator replies", () => {
  it("defaults byOperator to false", async () => {
    expect((await make()).byOperator).toBe(false);
  });

  it("stores byOperator on a reply", async () => {
    const parent = await make();
    expect((await make({ byOperator: true, parent: parent.id })).byOperator).toBe(true);
  });

  it("lets only a logged-in editor set byOperator", async () => {
    const { Comments } = await import("../src/collections/Comments");
    const field = Comments.fields.find((f) => "name" in f && f.name === "byOperator") as {
      access: { create: (a: never) => boolean; update: (a: never) => boolean };
    };
    for (const op of ["create", "update"] as const) {
      expect(field.access[op]({ req: { user: null } } as never)).toBe(false);
      expect(field.access[op]({ req: { user: editor } } as never)).toBe(true);
    }
  });
});
