import { beforeEach, describe, expect, it, vi } from "vitest";

const { create, find, verifyTurnstile } = vi.hoisted(() => ({
  create: vi.fn(),
  find: vi.fn(),
  verifyTurnstile: vi.fn(),
}));
vi.mock("@services/turnstile.ts", () => ({ verifyTurnstile }));
vi.mock("@services/payload.ts", () => ({
  getPayloadClient: async () => ({ create, find }),
  siteRead: () => ({}),
}));

import type { APIContext } from "astro";

import { POST } from "@/pages/api/suggest-word.ts";

const valid = {
  berlinerWord: "Kiez",
  example: "",
  translation: "Viertel",
  turnstileToken: "tok",
  userMail: "gast@example.com",
  userName: "",
};
const post = (body: unknown, raw = false) =>
  POST({
    clientAddress: "1.2.3.4",
    request: new Request("https://berliner-schnauze.wtf/api/suggest-word", {
      body: raw ? (body as string) : JSON.stringify(body),
      method: "POST",
    }),
  } as unknown as APIContext);

beforeEach(() => {
  verifyTurnstile.mockReset().mockResolvedValue("pass");
  create.mockReset().mockResolvedValue({ id: 1 });
  find.mockReset().mockResolvedValue({ docs: [] });
});

describe("POST /api/suggest-word", () => {
  it("hands Turnstile the proxy's X-Forwarded-For entry, not the client-supplied first one", async () => {
    await POST({
      clientAddress: "6.6.6.6",
      request: new Request("https://berliner-schnauze.wtf/api/suggest-word", {
        body: JSON.stringify(valid),
        headers: { "x-forwarded-for": "6.6.6.6, 9.8.7.6" },
        method: "POST",
      }),
    } as unknown as APIContext);
    expect(verifyTurnstile).toHaveBeenCalledWith("tok", "9.8.7.6");
  });

  it("stores a valid suggestion with a valid token", async () => {
    const res = await post(valid);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ sent: true });
    expect(verifyTurnstile).toHaveBeenCalledWith("tok", "1.2.3.4");
    expect(create).toHaveBeenCalledOnce();
    expect(create.mock.calls[0]?.[0].collection).toBe("suggestions");
    expect(create.mock.calls[0]?.[0].data).toMatchObject({
      berlinerWord: "Kiez",
      userMail: "gast@example.com",
    });
    expect(create.mock.calls[0]?.[0].data).not.toHaveProperty("turnstileToken");
  });

  it("turns the extra fields into rows and the type and topics into ids", async () => {
    find.mockImplementation(async ({ collection }: { collection: string }) => ({
      docs: [{ id: collection === "themen" ? 7 : 3 }],
    }));
    const res = await post({
      ...valid,
      additionalExamples: ["Ein Satz."],
      additionalMeanings: ["Zweite Bedeutung", " "],
      alternativeSpellings: ["Kiez", "Kietz"],
      article: "der",
      origin: "Aus dem Slawischen.",
      plural: "Kieze",
      themen: ["stadtleben"],
      wordType: "noun",
    });
    expect(res.status).toBe(200);
    expect(create.mock.calls[0]?.[0].data).toMatchObject({
      additionalExamples: [{ text: "Ein Satz." }],
      additionalMeanings: [{ text: "Zweite Bedeutung" }],
      alternativeSpellings: [{ text: "Kiez" }, { text: "Kietz" }],
      article: "der",
      origin: "Aus dem Slawischen.",
      plural: "Kieze",
      themen: [7],
      wordType: 3,
    });
  });

  it("refuses more than five further meanings", async () => {
    const res = await post({
      ...valid,
      additionalMeanings: Array.from({ length: 6 }, (_, i) => `Bedeutung ${i}`),
    });
    expect(res.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it.each([
    ["a missing token", { ...valid, turnstileToken: undefined }],
    ["an empty token", { ...valid, turnstileToken: "" }],
    ["a token that is not a string", { ...valid, turnstileToken: 1 }],
  ])("answers 403 and stores nothing for %s", async (_name, body) => {
    verifyTurnstile.mockResolvedValue("fail");
    const res = await post(body);
    expect(res.status).toBe(403);
    expect(create).not.toHaveBeenCalled();
  });

  it("answers 403 when Cloudflare rejects the token and 503 when the check is broken", async () => {
    verifyTurnstile.mockResolvedValue("fail");
    expect((await post(valid)).status).toBe(403);
    verifyTurnstile.mockResolvedValue("unavailable");
    expect((await post(valid)).status).toBe(503);
    expect(create).not.toHaveBeenCalled();
  });

  it("answers 400 for an invalid suggestion without asking Cloudflare or storing", async () => {
    const res = await post({ ...valid, translation: "" });
    expect(res.status).toBe(400);
    expect(verifyTurnstile).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  it("rejects an email that tries to inject a header before it is stored", async () => {
    const res = await post({ ...valid, userMail: "a@b.de\r\nBcc: x@evil.example" });
    expect(res.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it.each([["not json"], [""]])("answers 400 for a body that is not json (%j)", async (body) => {
    expect((await post(body, true)).status).toBe(400);
  });

  it("answers 502 when the suggestion cannot be stored", async () => {
    create.mockRejectedValue(new Error("db down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await post(valid);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: expect.any(String) });
  });

  it("never caches a response", async () => {
    expect((await post(valid)).headers.get("Cache-Control")).toBe("no-store");
    expect((await post({ ...valid, translation: "" })).headers.get("Cache-Control")).toBe(
      "no-store",
    );
  });

  it("answers 400 for a Payload 4xx, 502 for a 5xx", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    create.mockRejectedValueOnce(Object.assign(new Error("hook"), { status: 400 }));
    expect((await post(valid)).status).toBe(400);
    create.mockRejectedValueOnce(Object.assign(new Error("boom"), { status: 500 }));
    expect((await post(valid)).status).toBe(502);
  });
});
