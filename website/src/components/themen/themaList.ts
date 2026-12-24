import { fold, highlightParts, matchesPills, normalizeQuery } from "@lib/themen.ts";
import { setMatomoSearch, trackEvent } from "@utils/analytics";
import { formatCount } from "@utils/formatCount.ts";

// Behaviour of the Thema A–Z list (docs/design/themen-v1/SPEC.md D): live search and pills hide server-rendered
// entries, the letter bar follows the scroll position, the A–Z grid opens on mobile, state lives in the URL.

const DEBOUNCE_MS = 150;
/** Site search counts one query per typing pause (like useSearchTracking on /wort). */
const SEARCH_TRACK_MS = 1000;

type Row = {
  el: HTMLElement;
  auch: string[];
  link: HTMLAnchorElement;
  dd: HTMLElement | null;
  word: string;
  meanings: string;
  /** word and meanings folded once (fold), for matching and marking on every keystroke. */
  foldedWord: string;
  foldedMeanings: string;
  /** True while the row shows <mark>s, so a new query repaints only rows that had or get one. */
  marked: boolean;
};

/** Text into `el`, every match of the folded query wrapped in <mark>. */
const paint = (el: HTMLElement, text: string, q: string, folded: string) => {
  el.replaceChildren(
    ...highlightParts(text, q, folded).map((p) => {
      if (!p.mark) return document.createTextNode(p.text);
      const mark = document.createElement("mark");
      mark.textContent = p.text;
      return mark;
    }),
  );
};

const nm = (n: number) => {
  const span = document.createElement("span");
  span.className = "nm";
  span.textContent = formatCount(n);
  return span;
};

/** „Körper“, „Körper oder Geld“, „Körper, Geld oder Essen“. */
const orList = (names: string[]) =>
  names.length > 1 ? `${names.slice(0, -1).join(", ")} oder ${names.at(-1)}` : (names[0] ?? "");

/** Starts the list of the page (none: nothing to do) and returns its cleanup, for `onPage`. */
export const initThemaList = (): (() => void) | void => {
  const root = document.querySelector<HTMLElement>("[data-thema-list]");
  if (!root) return;
  const ac = new AbortController();
  const { signal } = ac;
  const $ = <T extends Element>(sel: string) => root.querySelector<T>(sel);
  const $$ = <T extends Element>(sel: string) => [...root.querySelectorAll<T>(sel)];

  const input = $<HTMLInputElement>("[data-q]")!;
  const clear = $<HTMLButtonElement>("[data-clear]")!;
  const hits = $<HTMLElement>("[data-hits]")!;
  const empty = $<HTMLElement>("[data-empty]")!;
  const nav = $<HTMLElement>("[data-abc]")!;
  const az = $<HTMLButtonElement>("[data-az]")!;
  const raster = $<HTMLElement>("[data-raster]")!;
  const pills = $$<HTMLButtonElement>("[data-pill]");
  const sections = $$<HTMLElement>("[data-section]");
  const total = Number(root.dataset.total);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const behavior = (): ScrollBehavior => (reduceMotion.matches ? "auto" : "smooth");

  const rows: Row[] = $$<HTMLElement>("[data-entry]").map((el) => {
    const link = el.querySelector<HTMLAnchorElement>("dt a")!;
    const dd = el.querySelector<HTMLElement>("dd");
    const word = link.textContent ?? "";
    const meanings = dd?.textContent ?? "";
    return {
      auch: (el.dataset.auch ?? "").split(" ").filter(Boolean),
      dd,
      el,
      foldedMeanings: fold(meanings),
      foldedWord: fold(word),
      link,
      marked: false,
      meanings,
      word,
    };
  });

  root.dataset.js = "";

  // The bar's height for the sticky letters and jump targets (SPEC E: never hide a focus target). Only the closed
  // bar counts: the open A–Z grid closes before a jump, so its height must not end up in the scroll padding.
  const html = document.documentElement;
  const measureBar = () => {
    const h = nav.offsetHeight;
    if (h > 0 && raster.hidden) html.style.setProperty("--thema-bar-height", `${h}px`);
  };
  const barObserver = new ResizeObserver(measureBar);
  barObserver.observe(nav);

  // Current letter (SPEC D): the first visible section inside the band below the sticky bar.
  let current = "";
  const inBand = new Set<Element>();
  const setCurrent = (letter: string) => {
    current = letter;
    for (const a of nav.querySelectorAll<HTMLAnchorElement>("a[data-letter]"))
      if (a.dataset.letter === letter) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    const section = sections.find((s) => s.dataset.section === letter);
    const count = section?.querySelectorAll("[data-entry]:not([hidden])").length ?? 0;
    nav.querySelector("[data-cur-letter]")!.textContent = letter;
    nav.querySelector("[data-cur-count]")!.textContent = formatCount(count);
    nav.querySelector("[data-cur-unit]")!.textContent = count === 1 ? "Wort" : "Wörter";
  };
  // The real height, not --site-header-offset: jump targets are padded by it (kopf-v1 DECISIONS 5).
  const headerHeight = () =>
    Number.parseFloat(getComputedStyle(html).getPropertyValue("--site-header-height")) || 0;
  const pickCurrent = (): string => {
    const visible = sections.filter((s) => !s.hidden);
    // The section that starts at or above the band's top edge (a jump lands it exactly there; the one before may
    // still touch the band with its last pixel), else the first one in the band.
    // Slack above the scroll padding's gap (--space-3) below the bar.
    const bandTop = headerHeight() + nav.offsetHeight + 24;
    const band = visible.filter((s) => inBand.has(s));
    const top = band.findLast((s) => s.getBoundingClientRect().top <= bandTop) ?? band[0];
    const keep = visible.find((s) => s.dataset.section === current);
    return (top ?? keep ?? visible[0])?.dataset.section ?? "";
  };
  const updateCurrent = () => setCurrent(pickCurrent());
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) inBand.add(e.target);
        else inBand.delete(e.target);
      updateCurrent();
    },
    { rootMargin: `-${Math.round(headerHeight() + nav.offsetHeight)}px 0px -55% 0px` },
  );
  for (const s of sections) io.observe(s);
  // The observer fires only when a section crosses the band; after a smooth jump nothing crosses any more, so the
  // scroll position settles the current letter too (once per frame, only when it changes).
  let frame = 0;
  addEventListener(
    "scroll",
    () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const letter = pickCurrent();
        if (letter !== current) setCurrent(letter);
      });
    },
    { passive: true, signal },
  );

  // Filtering (SPEC B7, D): search and pills combine with AND, several pills with OR.
  let painted = "";
  let tracked = "";
  let trackTimer: ReturnType<typeof setTimeout> | undefined;
  const apply = ({ syncUrl = true, track = true } = {}) => {
    const raw = input.value.trim();
    const q = normalizeQuery(raw);
    const queryChanged = q !== painted;
    const picked = pills.filter((p) => p.getAttribute("aria-pressed") === "true");
    const slugs = picked.map((p) => p.dataset.pill!);
    let shown = 0;
    for (const row of rows) {
      const hit = !!q && (row.foldedWord.includes(q) || row.foldedMeanings.includes(q));
      const ok = (!q || hit) && matchesPills(row.auch, slugs);
      row.el.hidden = !ok;
      if (ok) shown++;
      if (queryChanged && (hit || row.marked)) {
        paint(row.link, row.word, q, row.foldedWord);
        if (row.dd) paint(row.dd, row.meanings, q, row.foldedMeanings);
        row.marked = hit;
      }
    }
    painted = q;
    for (const s of sections) {
      const has = !!s.querySelector("[data-entry]:not([hidden])");
      s.hidden = !has;
      for (const a of nav.querySelectorAll<HTMLElement>(`a[data-letter="${s.dataset.section}"]`))
        a.hidden = !has;
      for (const off of nav.querySelectorAll<HTMLElement>(`[data-off="${s.dataset.section}"]`))
        off.hidden = has;
    }

    // Matomo site search (docs/claude/website-tracking.md): the term with its hit count, once per typing pause; 0 hits
    // is a gap in the Thema. A query changed or cleared within the pause drops the pending one.
    if (track && queryChanged) {
      clearTimeout(trackTimer);
      const count = shown;
      if (q && q !== tracked)
        trackTimer = setTimeout(() => {
          tracked = q;
          setMatomoSearch(raw, "Thema Search", count);
        }, SEARCH_TRACK_MS);
    }

    const filtered = !!q || slugs.length > 0;
    const sentence: (Node | string)[] = [];
    if (filtered && shown) {
      const count = document.createElement("b");
      count.append(nm(shown), " von ", nm(total), " Wörtern");
      const names = orList(picked.map((p) => p.dataset.name!));
      sentence.push(count);
      if (q) sentence.push(` passen zu „${raw}“`);
      if (q && slugs.length) sentence.push(` und stehen auch in ${names}.`);
      else if (slugs.length) sentence.push(` stehen auch in ${names}.`);
      else sentence.push(", gesucht in Wort und Bedeutung.");
    }
    hits.replaceChildren(...sentence);
    hits.hidden = !sentence.length;
    empty.hidden = !filtered || shown > 0;
    empty.querySelector("[data-empty-q]")!.textContent = raw;
    empty.querySelector<HTMLAnchorElement>("[data-global]")!.href =
      `/wort?q=${encodeURIComponent(raw)}`;
    empty.querySelector<HTMLAnchorElement>("[data-vorschlag-search]")!.href =
      `/wort-vorschlagen?wort=${encodeURIComponent(raw)}`;
    nav.hidden = filtered && !shown;
    clear.hidden = !input.value;
    updateCurrent();

    if (syncUrl) {
      // SPEC D: state in the address; keep the router's history state.
      const url = new URL(location.href);
      url.searchParams.delete("q");
      url.searchParams.delete("auch");
      if (q) url.searchParams.set("q", raw);
      if (slugs.length) url.searchParams.set("auch", slugs.join(","));
      history.replaceState(history.state, "", url);
    }
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  input.addEventListener(
    "input",
    () => {
      clearTimeout(timer);
      timer = setTimeout(apply, DEBOUNCE_MS);
    },
    { signal },
  );
  const reset = () => {
    clearTimeout(timer);
    input.value = "";
    for (const p of pills) p.setAttribute("aria-pressed", "false");
    trackEvent("Thema", "Filter changed", "reset");
    apply();
  };
  clear.addEventListener(
    "click",
    () => {
      clearTimeout(timer);
      input.value = "";
      apply();
      input.focus();
    },
    { signal },
  );
  empty.querySelector("[data-reset]")!.addEventListener(
    "click",
    (event) => {
      event.preventDefault();
      reset();
      input.focus();
    },
    { signal },
  );
  for (const pill of pills)
    pill.addEventListener(
      "click",
      () => {
        const on = pill.getAttribute("aria-pressed") !== "true";
        pill.setAttribute("aria-pressed", String(on));
        trackEvent("Thema", "Filter changed", `auch:${pill.dataset.pill}${on ? "" : ":off"}`);
        apply();
      },
      { signal },
    );

  // A–Z grid (mobile): Escape and a tap outside close it.
  const setOpen = (open: boolean) => {
    raster.hidden = !open;
    az.setAttribute("aria-expanded", String(open));
    // Closing changes the height synchronously; the observer would report it only after a jump has started.
    if (!open) measureBar();
  };
  az.addEventListener("click", () => setOpen(raster.hidden === true), { signal });
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && !raster.hidden) {
        setOpen(false);
        az.focus();
      }
    },
    { signal },
  );
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!raster.hidden && !nav.contains(event.target as Node)) setOpen(false);
    },
    { signal },
  );

  // A letter jumps to its section and moves focus to the heading (SPEC D); the hash goes into the address.
  nav.addEventListener(
    "click",
    (event) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-letter]");
      if (!link) return;
      event.preventDefault();
      const letter = link.dataset.letter!;
      const section = sections.find((s) => s.dataset.section === letter);
      if (!section) return;
      setOpen(false);
      trackEvent("Thema", "Alphabet jump", letter);
      section.scrollIntoView({ behavior: behavior(), block: "start" });
      section.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
      setCurrent(letter);
      const url = new URL(location.href);
      url.hash = `b-${letter}`;
      history.replaceState(history.state, "", url);
    },
    { signal },
  );

  // Matomo: which block sends visitors on (to a word or another Thema), and the way out of an empty search. The
  // page's other links (books, breadcrumbs) are tracked elsewhere or by Matomo's own link tracking.
  const page = root.closest<HTMLElement>("[data-thema-page]") ?? root;
  page.addEventListener(
    "click",
    (event) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      if (link.matches("[data-global]")) trackEvent("Thema", "Global search from empty", "");
      const section = link.closest<HTMLElement>("[data-track-section]")?.dataset.trackSection;
      if (section) trackEvent("Thema", "Internal link", section);
    },
    { signal },
  );

  // The magnifier scrolls to the search field and focuses it.
  $<HTMLButtonElement>("[data-find]")!.addEventListener(
    "click",
    () => {
      input.scrollIntoView({ behavior: behavior(), block: "center" });
      input.focus({ preventScroll: true });
    },
    { signal },
  );

  // Restore the state from the address (?q=, ?auch=); unknown pill slugs are ignored.
  const params = new URLSearchParams(location.search);
  input.value = params.get("q") ?? "";
  const auch = new Set((params.get("auch") ?? "").split(",").filter(Boolean));
  for (const p of pills) p.setAttribute("aria-pressed", String(auch.has(p.dataset.pill!)));
  // Restoring a shared address is no visitor action: no site search event (docs/claude/website-tracking.md).
  apply({ syncUrl: false, track: false });

  return () => {
    ac.abort();
    clearTimeout(timer);
    clearTimeout(trackTimer);
    cancelAnimationFrame(frame);
    io.disconnect();
    barObserver.disconnect();
    html.style.removeProperty("--thema-bar-height");
  };
};
