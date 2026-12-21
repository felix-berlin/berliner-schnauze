import { voterKey } from "@services/payload/comments.ts";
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

import { POST } from "@/pages/api/comment-reports.ts";

let n = 0;
/** Each test gets its own commentId, so the in-memory per-IP dedup never leaks between tests. */
const post = (body: Record<string, unknown>, ip = "9.9.9.9") =>
  POST({
    clientAddress: ip,
    cookies: { get: () => ({ value: "v-1" }), set: vi.fn() },
    request: new Request("https://berliner-schnauze.wtf/api/comment-reports", {
      body: JSON.stringify({ reason: "Spam", turnstileToken: "tok", ...body }),
      method: "POST",
    }),
  } as unknown as APIContext);
const uniqueViolation = Object.assign(new Error("The following field is invalid"), {
  data: { errors: [{ message: "Value must be unique", path: "comment_id, visitor" }] },
  name: "ValidationError",
  status: 400,
});
let id: number;

beforeEach(() => {
  id = 100 + ++n;
  verifyTurnstile.mockReset().mockResolvedValue("pass");
  create.mockReset().mockResolvedValue({ id: 1 });
  findByID.mockReset().mockResolvedValue({ id, status: "published" });
});

describe("POST /api/comment-reports", () => {
  it("creates once", async () => {
    const res = await post({ commentId: id });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ reported: true });
    expect(create.mock.calls[0]?.[0]).toMatchObject({
      collection: "comment-reports",
      data: { comment: id, reason: "Spam", visitor: voterKey("v-1") },
    });
  });

  it("second report from same IP within 24 h answers 200 but does not create", async () => {
    await post({ commentId: id });
    const res = await post({ commentId: id });
    expect(await res.json()).toEqual({ reported: true });
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("same visitor twice answers 200 without throwing", async () => {
    create.mockRejectedValue(uniqueViolation);
    const res = await post({ commentId: id });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ reported: true });
  });

  it("hands Turnstile the proxy's X-Forwarded-For entry, not the spoofable first one", async () => {
    await POST({
      clientAddress: "6.6.6.6",
      cookies: { get: () => ({ value: "v-1" }), set: vi.fn() },
      request: new Request("https://berliner-schnauze.wtf/api/comment-reports", {
        body: JSON.stringify({ commentId: id, reason: "Spam", turnstileToken: "tok" }),
        headers: { "x-forwarded-for": "6.6.6.6, 9.8.7.6" },
        method: "POST",
      }),
    } as unknown as APIContext);
    expect(verifyTurnstile).toHaveBeenCalledWith("tok", "9.8.7.6");
  });

  it("403 failed captcha, 503 unavailable", async () => {
    verifyTurnstile.mockResolvedValue("fail");
    expect((await post({ commentId: id })).status).toBe(403);
    verifyTurnstile.mockResolvedValue("unavailable");
    expect((await post({ commentId: id })).status).toBe(503);
    expect(create).not.toHaveBeenCalled();
  });

  it("404 on non-published", async () => {
    findByID.mockResolvedValue({ id, status: "hidden" });
    expect((await post({ commentId: id })).status).toBe(404);
    expect(create).not.toHaveBeenCalled();
  });

  it("generic ValidationError -> 502", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    create.mockRejectedValue(
      Object.assign(new Error("hook"), { name: "ValidationError", status: 400 }),
    );
    expect((await post({ commentId: id })).status).toBe(502);
  });

  it("502 on other errors", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    create.mockRejectedValue(new Error("db down: secret-value"));
    expect((await post({ commentId: id })).status).toBe(502);
    expect(error).toHaveBeenCalledWith("[comments report] failed: Error");
  });

  it("a failed create gives the hits back: the retry is stored, not acknowledged as success", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    create.mockRejectedValueOnce(new Error("db down"));
    expect((await post({ commentId: id })).status).toBe(502);
    const retry = await post({ commentId: id });
    expect(retry.status).toBe(200);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("429 once one client reported ten different comments in a day", async () => {
    const ip = "8.8.4.4";
    for (let i = 0; i < 10; i++)
      expect((await post({ commentId: id + 1000 + i }, ip)).status).toBe(200);
    expect((await post({ commentId: id + 2000 }, ip)).status).toBe(429);
  });
});
