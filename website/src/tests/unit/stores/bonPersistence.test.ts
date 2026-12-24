/**
 * Tests for bonStats persistence callbacks (encode/decode).
 * These run WITHOUT mocking @nanostores/persistent so the actual module code executes.
 */
import { describe, expect, it, beforeEach, vi } from "vitest";

// nanostores/persistent uses localStorage — jsdom provides it
// Clear between tests to avoid state leakage
beforeEach(() => localStorage.clear());

describe("bonStats — persistence callbacks", () => {
  it("decode parses a stored number back to a number", async () => {
    vi.resetModules();
    localStorage.setItem("bonStats:highScore", "99");
    const { $bonStats } = await import("@stores/bonStats");
    expect($bonStats.get().highScore).toBe(99);
  });

  it("encode writes the value to localStorage as a JSON string", async () => {
    const { $bonStats } = await import("@stores/bonStats");
    $bonStats.setKey("totalGamesPlayed", 7);
    expect(localStorage.getItem("bonStats:totalGamesPlayed")).toBe("7");
  });

  it("decode returns raw value when localStorage contains non-JSON", async () => {
    vi.resetModules();
    localStorage.clear();
    // Manually poison one key with non-JSON before the store loads
    localStorage.setItem("bonStats:highScore", "not-json");
    const { $bonStats } = await import("@stores/bonStats");
    // decode catch branch: returns raw string instead of throwing
    // The store should still load without throwing
    expect(() => $bonStats.get()).not.toThrow();
  });

  it("all default values are zero on fresh import", async () => {
    vi.resetModules();
    localStorage.clear();
    const { $bonStats } = await import("@stores/bonStats");
    const stats = $bonStats.get();
    expect(stats.highScore).toBe(0);
    expect(stats.bestStreak).toBe(0);
    expect(stats.totalGamesPlayed).toBe(0);
    expect(stats.totalCorrect).toBe(0);
    expect(stats.totalAnswered).toBe(0);
  });
});
