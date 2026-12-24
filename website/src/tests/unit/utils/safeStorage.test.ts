// @vitest-environment jsdom
import { safeGet, safeGetJson, safeSet } from "@utils/safeStorage.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("safeStorage", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("reads, writes and removes", () => {
    expect(safeGet("k")).toBeNull();
    safeSet("k", "v");
    expect(safeGet("k")).toBe("v");
    safeSet("k", null);
    expect(safeGet("k")).toBeNull();
  });
  it("parses JSON and yields undefined for missing or malformed values", () => {
    expect(safeGetJson("k")).toBeUndefined();
    safeSet("k", "{nope");
    expect(safeGetJson("k")).toBeUndefined();
    safeSet("k", '{"a":1}');
    expect(safeGetJson("k")).toEqual({ a: 1 });
  });
  it("keeps the session area apart and reports whether a write worked", () => {
    sessionStorage.clear();
    expect(safeSet("k", '{"a":1}', "session")).toBe(true);
    expect(safeGet("k")).toBeNull();
    expect(safeGetJson("k", "session")).toEqual({ a: 1 });
    expect(safeSet("k", null, "session")).toBe(true);
    expect(safeGet("k", "session")).toBeNull();
  });
  it("falls back when reading window.sessionStorage itself throws", () => {
    vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(safeGet("k", "session")).toBeNull();
    expect(safeSet("k", "v", "session")).toBe(false);
  });
  it("stays silent when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(safeGet("k")).toBeNull();
    expect(safeGetJson("k")).toBeUndefined();
    expect(safeSet("k", "v")).toBe(false);
  });
});
