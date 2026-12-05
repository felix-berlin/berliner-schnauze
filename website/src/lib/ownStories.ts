import { safeGetJson, safeSet } from "@utils/safeStorage.ts";
import { EDIT_WINDOW_MS } from "payload-app/comments";

/**
 * Jeschichten this device sent in the last 5 minutes, with the edit key the server handed out (in this browser only:
 * the key is what allows editing and deleting). Entries vanish when the window is over, key included.
 */
export type OwnStory = { at: number; editKey: string; id: string; text: string };

const KEY = "bs-own-stories";

const valid = (s: unknown, now: number): s is OwnStory =>
  typeof s === "object" &&
  s !== null &&
  typeof (s as OwnStory).at === "number" &&
  typeof (s as OwnStory).editKey === "string" &&
  typeof (s as OwnStory).id === "string" &&
  typeof (s as OwnStory).text === "string" &&
  now - (s as OwnStory).at <= EDIT_WINDOW_MS;

export const ownStories = (now = Date.now()): OwnStory[] => {
  const parsed = safeGetJson(KEY);
  const all = Array.isArray(parsed) ? parsed : [];
  const kept = all.filter((s) => valid(s, now));
  // Expired keys leave the storage on the way.
  if (kept.length !== all.length) safeSet(KEY, kept.length ? JSON.stringify(kept) : null);
  return kept;
};

const write = (list: OwnStory[]): void => safeSet(KEY, list.length ? JSON.stringify(list) : null);

export const rememberOwnStory = (story: OwnStory): void =>
  write([...ownStories(story.at).filter((s) => s.id !== story.id), story]);

export const updateOwnStoryText = (id: string, text: string, now = Date.now()): void =>
  write(ownStories(now).map((s) => (s.id === id ? Object.assign({}, s, { text }) : s)));

export const forgetOwnStory = (id: string, now = Date.now()): void =>
  write(ownStories(now).filter((s) => s.id !== id));
