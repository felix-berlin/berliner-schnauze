import { ttl } from "@services/cache.ts";
import { fetchJson } from "@services/fetchJson.ts";
import { isE2eServer } from "@utils/e2eServer.ts";
import { WAKAPI_HOST } from "astro:env/client";
import { WAKAPI_API_KEY } from "astro:env/server";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface CachedStats {
  failed?: boolean;
  fetchedAt: number;
  hours: number;
  minutes: number;
  since?: string;
}

export interface WakapiStats {
  hours: number;
  minutes: number;
  /** First day Wakapi counted (`YYYY-MM-DD`). */
  since?: string;
}

const CACHE_FILE = join(process.cwd(), ".astro/wakapi-stats.json");
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour — stats don't need to be real-time
// Failures are cached too: without this, every render (the footer is on every
// page) retries the fetch and waits for the timeout while Wakapi is down.
const FAILURE_TTL_MS = 5 * 60 * 1000;

function readCache(): CachedStats | null {
  try {
    const data = JSON.parse(readFileSync(CACHE_FILE, "utf-8")) as CachedStats;
    const ttl = data.failed ? FAILURE_TTL_MS : CACHE_TTL_MS;
    if (Date.now() - data.fetchedAt < ttl) return data;
  } catch {
    /* file missing or malformed — treat as cache miss */
  }
  return null;
}

function writeCache(stats: CachedStats) {
  try {
    writeFileSync(CACHE_FILE, JSON.stringify(stats));
  } catch {
    /* non-critical — next request will just fetch again */
  }
}

// The e2e server renders a fixed line instead of live hours, so footer, Anki and /unterstuetzen screenshots do not drift.
const E2E_STATS: WakapiStats = { hours: 120, minutes: 0, since: "2022-10-28" };

async function loadStats(): Promise<WakapiStats> {
  if (isE2eServer()) return E2E_STATS;
  if (!WAKAPI_API_KEY) return { hours: 0, minutes: 0 };

  const cached = readCache();
  if (cached) return { hours: cached.hours, minutes: cached.minutes, since: cached.since };

  // Use the cached WakaTime-compat all-time endpoint. /api/summary?interval=any
  // is not a valid interval and triggers an unbounded aggregation that never
  // completes within the fetch timeout; this endpoint is precomputed (~500ms).
  const json = await fetchJson<{
    data?: { range?: { start_date?: string }; total_seconds?: number };
  }>(
    `${WAKAPI_HOST}/api/compat/wakatime/v1/users/current/all_time_since_today?project=berliner-schnauze`,
    { Authorization: `Bearer ${Buffer.from(WAKAPI_API_KEY).toString("base64")}` },
    "Wakapi stats",
  );
  const totalSeconds = json?.data?.total_seconds;
  if (!json || typeof totalSeconds !== "number") {
    // A failed request is already logged by fetchJson.
    if (json) console.warn("[wakapi] response without total_seconds");
    writeCache({ failed: true, fetchedAt: Date.now(), hours: 0, minutes: 0 });
    return { hours: 0, minutes: 0 };
  }
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const since = json.data?.range?.start_date;
  writeCache({ fetchedAt: Date.now(), hours, minutes, since });
  return { hours, minutes, since };
}

// The footer renders on every page: refresh hourly instead of re-reading and re-parsing the cache file
// per request. The file cache still spans restarts.
export const getWakapiStats = ttl(60 * 60 * 1000, loadStats, { external: true });
