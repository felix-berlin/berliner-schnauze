import { persistentMap } from "@nanostores/persistent";
import { jsonCodec } from "@utils/jsonCodec";
import { safeGet } from "@utils/safeStorage.ts";

export interface BonStats {
  highScore: number;
  bestStreak: number;
  totalGamesPlayed: number;
  totalCorrect: number;
  totalAnswered: number;
  playerName: string;
  hasSeenIntro: boolean;
}

const PREFIX = "bonStats:";

export const BON_STATS_START: Readonly<BonStats> = {
  bestStreak: 0,
  hasSeenIntro: false,
  highScore: 0,
  playerName: "",
  totalAnswered: 0,
  totalCorrect: 0,
  totalGamesPlayed: 0,
};

export const $bonStats = persistentMap<BonStats>(PREFIX, { ...BON_STATS_START }, jsonCodec);

/** Reads the stored stats again: a page restored from the back/forward cache missed the `storage` events. */
export const rereadBonStats = (): void => {
  const current = $bonStats.get();
  for (const key of Object.keys(BON_STATS_START) as (keyof BonStats)[]) {
    const raw = safeGet(PREFIX + key);
    const value = raw === null ? BON_STATS_START[key] : jsonCodec.decode(raw);
    if (value !== current[key]) $bonStats.setKey(key, value);
  }
};
