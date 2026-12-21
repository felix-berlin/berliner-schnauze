import { emptyForm, toPayload } from "@lib/vorschlag/form.ts";
import { queueResult, postSuggestion } from "@lib/vorschlag/send.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const payload = toPayload(
  { ...emptyForm(), meaning: "Beispielbedeutung", word: "Beispielwort" },
  { email: "", name: "" },
);
const reply = (status: number, body: unknown = {}) =>
  ({ json: async () => body, ok: status < 400, status }) as Response;

beforeEach(() => vi.stubGlobal("fetch", vi.fn()));
afterEach(() => vi.unstubAllGlobals());

describe("postSuggestion", () => {
  it("sends the payload with the token and reports a sent suggestion", async () => {
    vi.mocked(fetch).mockResolvedValue(reply(200));
    expect(await postSuggestion(payload, "tok")).toEqual({ kind: "sent" });
    const init = vi.mocked(fetch).mock.calls[0]![1] as RequestInit;
    expect(JSON.parse(init.body as string)).toMatchObject({
      berlinerWord: "Beispielwort",
      turnstileToken: "tok",
    });
  });

  it("calls a request that never arrived 'network'", async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError("offline"));
    expect(await postSuggestion(payload, "tok")).toEqual({ kind: "network" });
  });

  it.each([400, 413, 422])("treats %i as final and keeps the server's message", async (status) => {
    vi.mocked(fetch).mockResolvedValue(reply(status, { error: "Prüf deine Eingabe." }));
    expect(await postSuggestion(payload, "tok")).toEqual({
      kind: "refused",
      message: "Prüf deine Eingabe.",
    });
  });

  it.each([403, 404, 405, 408, 429, 500, 503])(
    "lets %i pass by itself (the suggestion stays queued)",
    async (status) => {
      vi.mocked(fetch).mockResolvedValue(reply(status));
      expect((await postSuggestion(payload, "tok")).kind).toBe("error");
    },
  );

  it("does not throw on a body that is not JSON", async () => {
    vi.mocked(fetch).mockResolvedValue({
      json: async () => {
        throw new SyntaxError("x");
      },
      ok: false,
      status: 400,
    } as unknown as Response);
    expect(await postSuggestion(payload, "tok")).toEqual({ kind: "refused", message: "" });
  });
});

describe("queueResult", () => {
  it("only a refusal leaves the queue without being sent", () => {
    expect(queueResult({ kind: "sent" })).toBe("sent");
    expect(queueResult({ kind: "refused", message: "" })).toBe("failed");
    expect(queueResult({ kind: "network" })).toBe("retry");
    expect(queueResult({ kind: "error", message: "" })).toBe("retry");
  });
});
