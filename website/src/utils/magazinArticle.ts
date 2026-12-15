import { initScrollSpy } from "@utils/scrollSpy";
import { initWordPreview } from "@utils/wordPreview.ts";

/** Opens the folded rest of a list (SPEC E: words after 9, sources after 3) and drops its button. */
const expand = (section: Element, focus: boolean) => {
  const button = section.querySelector<HTMLButtonElement>(".js-magazin-more");
  const rest = [...section.querySelectorAll<HTMLElement>("li[hidden]")];
  rest.forEach((item) => item.removeAttribute("hidden"));
  if (!button) return;
  button.setAttribute("aria-expanded", "true");
  button.hidden = true;
  if (focus) rest[0]?.querySelector<HTMLElement>("a")?.focus();
};

/** SPEC E: active contents entry (aria-current="location"), the „Alle n … zeigen“ buttons and the word preview. */
export const initMagazinArticle = (): void => {
  const article = document.querySelector<HTMLElement>(".o-magazin .article");
  if (!article) return;

  for (const nav of [".js-magazin-toc", ".js-magazin-toc-mobile"]) {
    initScrollSpy({
      getSectionId: (link) => link.dataset.toc,
      linkSelector: "[data-toc]",
      navSelector: nav,
      onActivate: (link, root) => {
        root.querySelector('[aria-current="location"]')?.removeAttribute("aria-current");
        link.setAttribute("aria-current", "location");
      },
    });
  }

  // hidden="until-found" is not in Safari: there the lists open in full (modern-web-guidance search-hidden-content).
  if (!("onbeforematch" in HTMLElement.prototype)) {
    article.querySelectorAll(".js-magazin-more").forEach((button) => {
      const section = button.closest("section");
      if (section) expand(section, false);
    });
    return initPreview(article);
  }

  article.querySelectorAll(".js-magazin-more").forEach((button) => {
    const section = button.closest("section");
    if (section) button.addEventListener("click", () => expand(section, true));
  });
  // A footnote or find-in-page reaching a folded source opens the whole list.
  article.addEventListener("beforematch", (event) => {
    const section = (event.target as Element).closest("section");
    if (section) expand(section, false);
  });
  article.addEventListener("click", (event) => {
    const href = (event.target as Element).closest("a")?.getAttribute("href");
    const target = href?.startsWith("#q") ? document.getElementById(href.slice(1)) : null;
    const section = target?.hidden ? target.closest("section") : null;
    if (section) expand(section, false);
  });

  initPreview(article);
};

const initPreview = (article: HTMLElement) => {
  const body = article.querySelector<HTMLElement>(".js-magazin-body");
  if (body) initWordPreview(body);
};
