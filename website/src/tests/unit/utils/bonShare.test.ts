import type { BonSharePayload } from "@utils/bonShare";

import { buildShareUrl, decodeShareHash, encodeShareHash } from "@utils/bonShare";
import { describe, expect, it } from "vitest";

const payload: BonSharePayload = {
  bestStreak: 7,
  correctAnswers: 14,
  date: "2026-06-11T00:00:00.000Z",
  score: 150,
  totalAnswered: 18,
};

/** A hash around any JSON value, Latin-1 only, as the old links were built. */
const encodeRaw = (value: unknown): string => {
  const b64 = btoa(JSON.stringify(value))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `uuid.${b64}`;
};

describe("encodeShareHash", () => {
  it("contains a UUID prefix (8-4-4-4-12 hex)", () => {
    const hash = encodeShareHash(payload);
    const [uuid] = hash.split(".");
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });

  it("two calls produce different UUIDs", () => {
    expect(encodeShareHash(payload)).not.toBe(encodeShareHash(payload));
  });
});

describe("decodeShareHash", () => {
  it("round-trips payload", () => {
    const hash = encodeShareHash(payload);
    expect(decodeShareHash(hash)).toEqual(payload);
  });

  it("returns null for empty string", () => {
    expect(decodeShareHash("")).toBeNull();
  });
});

describe("decodeShareHash — edge cases", () => {
  it("returns null when hash has no dot", () => {
    expect(decodeShareHash("nodothere")).toBeNull();
  });

  it("returns null when b64 part is empty (trailing dot)", () => {
    expect(decodeShareHash("some-uuid.")).toBeNull();
  });

  it("returns null for base64 that decodes to non-JSON", () => {
    expect(decodeShareHash("uuid.bm90anNvbg")).toBeNull();
  });
});

describe("decodeShareHash — names outside Latin-1", () => {
  it("round-trips Łukasz and Şeyma", () => {
    for (const playerName of ["Łukasz", "Şeyma", "Jürgen 🐻"])
      expect(decodeShareHash(encodeShareHash({ ...payload, playerName }))).toEqual({
        ...payload,
        playerName,
      });
  });

  it("still decodes an old Latin-1 link", () => {
    expect(decodeShareHash(encodeRaw({ ...payload, playerName: "Jürgen" }))?.playerName).toBe(
      "Jürgen",
    );
  });
});

describe("buildShareUrl", () => {
  it("returns a path with the correct route and a decodable r param", () => {
    const url = buildShareUrl(payload);
    expect(url.startsWith("/games/berliner-oder-nicht/share?r=")).toBe(true);
    const r = new URLSearchParams(url.split("?")[1]).get("r")!;
    expect(decodeShareHash(r)).toEqual(payload);
  });
});

describe("decodeShareHash — invalid payload validation", () => {
  const { date: _d, ...noDate } = payload;

  it.each([
    ["null", null],
    ["a primitive", 42],
    ["a negative score", { ...payload, score: -1 }],
    ["a score that is not a number", { ...payload, score: "not-a-number" }],
    ["a missing date", noDate],
    ["a playerName that is not a string", { ...payload, playerName: 123 }],
  ])("returns null for %s", (_, value) => {
    expect(decodeShareHash(encodeRaw(value))).toBeNull();
  });

  it("accepts valid payload with optional playerName as string", () => {
    expect(decodeShareHash(encodeRaw({ ...payload, playerName: "Alice" }))).toMatchObject({
      playerName: "Alice",
    });
  });
});
