import { trackEvent } from "@utils/analytics";
import { initScrollSpy } from "@utils/scrollSpy";
import { initWordPreview, stopWordPreview } from "@utils/wordPreview.ts";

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

// scrollSpy's window scroll listener outlives a view transition: stop the previous page's spies first.
let stopSpies: (() => void)[] = [];
let stopEnd = () => {};

/**
 * Matomo: the last block of the body came into view, once per page view. Armed by the first wheel, touch or key
 * input, not by `scroll`: the router scrolls on every navigation (top, or the saved position on back), and a short
 * article or a tall screen would count without the visitor reading on. Returns the cleanup.
 */
const watchEnd = (article: HTMLElement): (() => void) => {
  const last = article.querySelector(".js-magazin-body")?.lastElementChild;
  if (!last) return () => {};
  let observer: IntersectionObserver | undefined;
  const arm = () => {
    observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      trackEvent("Magazin", "Read to end", location.pathname);
      observer?.disconnect();
    });
    observer.observe(last);
  };
  const inputs = ["wheel", "touchmove", "keydown"] as const;
  const onInput = () => {
    inputs.forEach((type) => window.removeEventListener(type, onInput));
    arm();
  };
  inputs.forEach((type) => window.addEventListener(type, onInput, { passive: true }));
  return () => {
    inputs.forEach((type) => window.removeEventListener(type, onInput));
    observer?.disconnect();
  };
};

/** SPEC E: active contents entry (aria-current="location"), the „Alle n … zeigen“ buttons and the word preview. */
export const initMagazinArticle = (): void => {
  stopSpies.forEach((stop) => stop());
  stopEnd();
  stopEnd = () => {};
  const article = document.querySelector<HTMLElement>(".o-magazin .article");
  if (!article) {
    stopSpies = [];
    return stopWordPreview();
  }

  stopSpies = [".js-magazin-toc", ".js-magazin-toc-mobile"].map((nav) =>
    initScrollSpy({
      getSectionId: (link) => link.dataset.toc,
      linkSelector: "[data-toc]",
      navSelector: nav,
      onActivate: (link, root) => {
        root.querySelector('[aria-current="location"]')?.removeAttribute("aria-current");
        link.setAttribute("aria-current", "location");
      },
    }),
  );

  stopEnd = watchEnd(article);

  // Without beforematch (Safari as of 2026-12) folded items are unreachable: the lists open in full
  // (modern-web-guidance search-hidden-content).
  const canFold = "onbeforematch" in HTMLElement.prototype;
  article.querySelectorAll(".js-magazin-more").forEach((button) => {
    const section = button.closest("section");
    if (!section) return;
    const heading = section.querySelector("h2")?.textContent?.trim() ?? "";
    if (canFold)
      button.addEventListener("click", () => {
        trackEvent("Magazin", "Section expanded", heading);
        expand(section, true);
      });
    else expand(section, false);
  });
  if (!canFold) return initPreview(article);

  // Find-in-page or a hash jump reaching a folded item opens the whole list.
  article.addEventListener("beforematch", (event) => {
    const section = (event.target as Element).closest("section");
    if (section) expand(section, false);
  });
  // A click on a footnote whose hash is already in the URL does not navigate, so beforematch never fires.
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
