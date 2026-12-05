// @vitest-environment jsdom
import {
  forgetOwnStory,
  ownStories,
  rememberOwnStory,
  updateOwnStoryText,
} from "@lib/ownStories.ts";
import { beforeEach, describe, expect, it } from "vitest";

const NOW = 1_000_000;
const own = { at: NOW, editKey: "k".repeat(43), id: "7", text: "Ditt war so" };

beforeEach(() => localStorage.clear());

describe("ownStories", () => {
  it("remembers a sent story with its edit key and reads it back", () => {
    rememberOwnStory(own);
    expect(ownStories(NOW + 1000)).toEqual([own]);
  });

  it("drops stories whose 5 minutes are over", () => {
    rememberOwnStory(own);
    expect(ownStories(NOW + 5 * 60_000 + 1)).toEqual([]);
    expect(localStorage.getItem("bs-own-stories")).toBeNull();
  });

  it("still holds a story at exactly 5 minutes, as the server does", () => {
    rememberOwnStory(own);
    expect(ownStories(NOW + 5 * 60_000)).toEqual([own]);
  });

  it("updates the text and forgets a story", () => {
    rememberOwnStory(own);
    updateOwnStoryText("7", "Ditt war janz anders", NOW + 1);
    expect(ownStories(NOW + 1)[0]?.text).toBe("Ditt war janz anders");
    forgetOwnStory("7", NOW + 1);
    expect(ownStories(NOW + 1)).toEqual([]);
  });

  it("survives broken storage content", () => {
    localStorage.setItem("bs-own-stories", "{not json");
    expect(ownStories(NOW)).toEqual([]);
    localStorage.setItem("bs-own-stories", JSON.stringify([{ id: 1 }, "x", null]));
    expect(ownStories(NOW)).toEqual([]);
  });
});
