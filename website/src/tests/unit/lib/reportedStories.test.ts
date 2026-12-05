// @vitest-environment jsdom
import { readReported, rememberReported } from "@lib/reportedStories.ts";
import { beforeEach, describe, expect, it } from "vitest";

beforeEach(() => localStorage.clear());

describe("reportedStories", () => {
  it("remembers an id once", () => {
    rememberReported("7");
    rememberReported("7");
    expect(readReported()).toEqual(["7"]);
  });

  it("keeps the newest 200 ids", () => {
    for (let i = 1; i <= 205; i++) rememberReported(String(i));
    const ids = readReported();
    expect(ids).toHaveLength(200);
    expect(ids[0]).toBe("6");
    expect(ids.at(-1)).toBe("205");
  });

  it("reads broken storage as nothing", () => {
    localStorage.setItem("bs-reported-stories", "{not json");
    expect(readReported()).toEqual([]);
    localStorage.setItem("bs-reported-stories", JSON.stringify({ a: 1 }));
    expect(readReported()).toEqual([]);
  });
});
