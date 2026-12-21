import { beforeEach, describe, expect, it, vi } from "vitest";

const { create, findByID, verifyTurnstile } = vi.hoisted(() => ({
  create: vi.fn(),
  findByID: vi.fn(),
  verifyTurnstile: vi.fn(),
}));
vi.mock("@services/turnstile.ts", () => ({ verifyTurnstile }));
vi.mock("@services/payload.ts", () => ({
  getPayloadClient: async () => ({ create, findByID }),
}));

import type { APIContext } from "astro";

import { createHash } from "node:crypto";

import { POST } from "@/pages/api/comments/index.ts";

const cookies = { get: () => undefined, set: vi.fn() };
const valid = { parentId: 9, text: "Ditt stimmt, ick kenn dit ooch", turnstileToken: "tok" };
const post = (body: unknown) =>
  POST({
    clientAddress: "1.2.3.4",
    cookies,
    request: new Request("https://x.test/api/comments", {
      body: JSON.stringify(body),
      method: "POST",
    }),
  } as unknown as APIContext);
const parent = (extra: Record<string, unknown> = {}) => ({
  id: 9,
  parent: null,
  status: "published",
  word: 5,
  ...extra,
});

beforeEach(() => {
  verifyTurnstile.mockReset().mockResolvedValue("pass");
  findByID.mockReset().mockResolvedValue(parent());
  create.mockReset().mockResolvedValue({ id: 31, status: "pending" });
});

describe("POST /api/comments (reply)", () => {
  it("201 stores a review-held reply on the word of its parent and returns the edit key", async () => {
    const res = await post({ ...valid, name: "Icke" });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body).toMatchObject({ id: 31, ok: true });
    expect(body.editKey).toHaveLength(43);
    const args = create.mock.calls[0]?.[0];
    expect(args.context).toEqual({ review: true });
    expect(args.data).toMatchObject({ authorName: "Icke", parent: 9, word: 5 });
    expect(args.data.editKeyHash).toBe(createHash("sha256").update(body.editKey).digest("hex"));
    expect(JSON.stringify(body)).not.toContain(args.data.editKeyHash);
    expect(args.data).not.toHaveProperty("byOperator");
  });

  it("ignores byOperator and status in the body", async () => {
    await post({ ...valid, byOperator: true, status: "published" });
    const data = create.mock.calls[0]?.[0].data;
    expect(data).not.toHaveProperty("byOperator");
    expect(data).not.toHaveProperty("status");
  });

  it("404 when the parent is not published or does not exist", async () => {
    findByID.mockResolvedValue(parent({ status: "pending" }));
    expect((await post(valid)).status).toBe(404);
    findByID.mockRejectedValue(Object.assign(new Error("Not Found"), { status: 404 }));
    expect((await post(valid)).status).toBe(404);
    expect(create).not.toHaveBeenCalled();
  });

  it("400 for 501 characters and for a missing parent", async () => {
    expect((await post({ ...valid, text: "a".repeat(501) })).status).toBe(400);
    expect((await post({ text: valid.text, turnstileToken: "tok" })).status).toBe(400);
  });

  it("502 when the reply cannot be stored, 400 when a hook refuses it", async () => {
    create.mockRejectedValueOnce(new Error("db down"));
    expect((await post(valid)).status).toBe(502);
    create.mockRejectedValueOnce(Object.assign(new Error("invalid"), { status: 400 }));
    expect((await post(valid)).status).toBe(400);
  });

  it("403 without a passed captcha", async () => {
    verifyTurnstile.mockResolvedValue("fail");
    expect((await post(valid)).status).toBe(403);
  });
});
