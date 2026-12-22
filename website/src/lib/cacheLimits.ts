/**
 * How long the service worker hands out a cached response, in seconds, per runtime cache. Read by the Workbox config
 * (astro.config.mjs) and by /settings/cache, which only promises offline what is still valid.
 */
export const CACHE_MAX_AGE = {
  "api-search-index": 604_800, // 7 days; refreshed in the background once per page session while online
  "api-word-of-the-day": 10_800, // 3 hours
  pages: 86_400, // 24 hours
} as const;
