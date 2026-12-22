// Shared by the header links and the main menu: which entries sit in the header and which one is current.

/** Header links by path (SPEC E): the CMS keeps title and order; `title` overrides the long CMS title. */
const HEADER_LINKS: Record<string, { title?: string }> = {
  "/games/berliner-oder-nicht": { title: "Spiel" },
  "/magazin": {},
  "/themen": {},
  "/wort": {},
};

export const headerLinks = <T extends { link: string; title: string }>(items: T[]): T[] =>
  items
    .filter((item) => Object.hasOwn(HEADER_LINKS, item.link))
    .map((item) =>
      Object.assign({}, item, { title: HEADER_LINKS[item.link]?.title ?? item.title }),
    );

/** `aria-current` for a link: "page" on the exact address, "true" below it (SPEC H). */
export function currentState(pathname: string, link: string): "page" | "true" | undefined {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === link) return "page";
  return path.startsWith(`${link}/`) ? "true" : undefined;
}
