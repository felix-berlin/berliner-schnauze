/** The Jeschichte id of a `#story-<id>` link, also of the old `#kommentar-<id>` (same ids); null for any other hash. */
export const resolveStoryHash = (hash: string): null | string =>
  /^#(?:story|kommentar)-(\d+)$/.exec(hash)?.[1] ?? null;
