/** The Jeschichte id of a `#story-<id>` link, also of the old `#kommentar-<id>` (same ids); null for any other hash. */
export const resolveStoryHash = (hash: string): null | string =>
  /^#(?:story|kommentar)-(\d+)$/.exec(hash)?.[1] ?? null;

/**
 * A story link has no target in the server HTML (the list is an island that loads on view), so the browser stays at the
 * top and the island never comes into view. Bring the section in view; WordStories then follows the hash itself.
 */
export const revealLinkedStories = (hash: string, doc: Document = document): boolean => {
  if (!resolveStoryHash(hash)) return false;
  doc.getElementById("jeschichten")?.scrollIntoView();
  return true;
};
