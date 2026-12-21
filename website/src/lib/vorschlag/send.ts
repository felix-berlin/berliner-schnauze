import type { VorschlagPayload } from "./form.ts";
import type { SendResult } from "./queue.ts";

/** "network": the request never reached the server (offline); "refused": the server said no for good (4xx). */
export type SendOutcome =
  | { kind: "error"; message: string }
  | { kind: "network" }
  | { kind: "refused"; message: string }
  | { kind: "sent" };

const FINAL = new Set([400, 413, 422]);

/** One POST of a suggestion. Never throws: a failed fetch is `network`. */
export const postSuggestion = async (
  payload: VorschlagPayload,
  turnstileToken: string,
): Promise<SendOutcome> => {
  let res: Response;
  try {
    res = await fetch("/api/suggest-word", {
      body: JSON.stringify({ ...payload, turnstileToken }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
  } catch {
    return { kind: "network" };
  }
  if (res.ok) return { kind: "sent" };
  const body = (await res.json().catch(() => ({}))) as { error?: unknown };
  const message = typeof body.error === "string" ? body.error : "";
  // Only a rejected body is final. 403 (captcha, a fresh token helps), 404/405/408 (a rolling release or a proxy
  // hiccup), 429 and 5xx pass by themselves: the suggestion must stay queued.
  return FINAL.has(res.status) ? { kind: "refused", message } : { kind: "error", message };
};

/** What the offline queue does with an outcome. */
export const queueResult = (outcome: SendOutcome): SendResult =>
  outcome.kind === "sent" ? "sent" : outcome.kind === "refused" ? "failed" : "retry";
