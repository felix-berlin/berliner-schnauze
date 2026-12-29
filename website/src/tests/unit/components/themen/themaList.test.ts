// @vitest-environment node
// Astro renders only outside jsdom, so the script runs in a JSDOM built here from the rendered HTML.
import { JSDOM } from "jsdom";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createAstroRender } from "../../helpers";

const { setMatomoSearch, trackEvent } = vi.hoisted(() => ({
  setMatomoSearch: vi.fn(),
  trackEvent: vi.fn(),
}));
vi.mock("@utils/analytics", () => ({ setMatomoSearch, trackEvent }));

// The Thema A–Z list (docs/design/themen-v1/SPEC.md B4, B7, D): server HTML from ThemaList.astro, then the script.
const entry = (word: string, meanings: string[], auch: string[] = []) => ({
  auch,
  id: word.length,
  meanings,
  slug: word.toLowerCase(),
  word,
});
const groups = [
  {
    entries: [
      entry("Armleuchter", ["dummer Mensch"], ["koerper"]),
      entry("Ärmel", ["Kleidungsstück"]),
      entry("Aas", ["unbeliebter Mensch"], ["geld"]),
    ],
    letter: "A",
  },
  { entries: [entry("Dämlack", ["Dummkopf"], ["koerper"]), entry("Dussel", [])], letter: "D" },
];
const props = {
  groups,
  pills: [
    { count: 43, name: "Körper", slug: "koerper" },
    { count: 7, name: "Geld", slug: "geld" },
  ],
  slug: "schimpf",
  total: 5,
};

let html = "";
beforeAll(async () => {
  const render = await createAstroRender(
    (await import("@components/themen/ThemaList.astro")).default,
  );
  html = await render(props);
}, 30_000);

const observed: Element[] = [];
let ioCallback: IntersectionObserverCallback = () => {};
let roCallback: () => void = () => {};
let dom: JSDOM;
let document: Document;
let location: Location;
const scrollIntoView = vi.fn();
let stop: (() => void) | undefined;

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  observed.length = 0;
  scrollIntoView.mockClear();
});
afterEach(() => {
  stop?.();
  stop = undefined;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const mount = async (url = "/themen/schimpf") => {
  dom = new JSDOM(`<!doctype html><body>${html}</body>`, {
    url: `https://berliner-schnauze.wtf${url}`,
  });
  const win = dom.window;
  ({ document, location } = win);
  win.Element.prototype.scrollIntoView = scrollIntoView;
  vi.stubGlobal("document", win.document);
  vi.stubGlobal("history", win.history);
  vi.stubGlobal("AbortController", win.AbortController);
  vi.stubGlobal("location", win.location);
  vi.stubGlobal("getComputedStyle", win.getComputedStyle.bind(win));
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  vi.stubGlobal("addEventListener", win.addEventListener.bind(win));
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => setTimeout(cb, 16));
  vi.stubGlobal("cancelAnimationFrame", (id: number) => clearTimeout(id));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: IntersectionObserverCallback) {
        ioCallback = cb;
      }
      observe(el: Element) {
        observed.push(el);
      }
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(cb: () => void) {
        roCallback = cb;
      }
      observe() {}
      disconnect() {}
    },
  );
  const { initThemaList } = await import("@components/themen/themaList.ts");
  stop = initThemaList() ?? undefined;
};
const q = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const visibleWords = () =>
  [...document.querySelectorAll<HTMLElement>("[data-entry]")]
    .filter((el) => !el.hidden)
    .map((el) => el.querySelector("dt")!.textContent?.trim());
const search = (value: string) => {
  const input = q<HTMLInputElement>("[data-q]");
  input.value = value;
  input.dispatchEvent(new dom.window.Event("input"));
  vi.advanceTimersByTime(150);
};
const pill = (slug: string) => q<HTMLButtonElement>(`[data-pill="${slug}"]`);

describe("ThemaList.astro", () => {
  it("renders every word as a glossary entry with letter sections and the register", () => {
    expect(html.match(/data-entry/g)).toHaveLength(5);
    expect(html).toContain('<h2 class="struct h2" id="alle">Alle 5 Wörter von A bis Z</h2>');
    expect(html).toMatch(/<dt>\s*<a href="\/wort\/armleuchter">Armleuchter<\/a>\s*<\/dt>/);
    expect(html).toContain("<dd>dummer Mensch</dd>");
    expect(html).toMatch(/id="b-A"/);
    expect(html).toMatch(/<a data-letter="A" href="#b-A">A<\/a>/);
    // C has no words: grey, hidden from assistive tech, not a link
    expect(html).toContain('<span aria-hidden="true">C</span>');
    expect(html).not.toContain('href="#b-C"');
    expect(html).toContain('aria-label="Im Thema suchen"');
    expect(html).toContain('aria-pressed="false"');
  });
});

describe("themaList.ts", () => {
  it("marks the list as scripted and shows the first letter as current", async () => {
    await mount();
    expect(q("[data-thema-list]").dataset.js).toBe("");
    expect(q('.letters a[data-letter="A"]').getAttribute("aria-current")).toBe("location");
    expect(q("[data-cur-count]").textContent).toBe("3");
    expect(q("[data-hits]").hidden).toBe(true);
  });

  it("searches word and meanings from 2 characters, ignoring umlauts, with marks and a count", async () => {
    await mount();
    search("d");
    expect(visibleWords()).toHaveLength(5);
    search("dumm");
    expect(visibleWords()).toEqual(["Armleuchter", "Dämlack"]);
    expect(q("[data-hits]").textContent).toBe(
      "2 von 5 Wörtern passen zu „dumm“, gesucht in Wort und Bedeutung.",
    );
    expect(q("#b-A dd mark").textContent).toBe("dumm");
    expect(q("#b-D dd mark").textContent).toBe("Dumm");
    search("arm");
    expect(visibleWords()).toEqual(["Armleuchter", "Ärmel"]);
    expect(q("#b-D").hidden).toBe(true);
    // D has no hits: its register link turns into the grey span
    expect(q<HTMLAnchorElement>('.letters a[data-letter="D"]').hidden).toBe(true);
    expect(q('.letters [data-off="D"]').hidden).toBe(false);
    expect(location.search).toBe("?q=arm");
    expect(q("[data-clear]").hidden).toBe(false);
  });

  it("filters by pills (OR) and combines them with the search (AND)", async () => {
    await mount();
    pill("koerper").click();
    expect(pill("koerper").getAttribute("aria-pressed")).toBe("true");
    expect(visibleWords()).toEqual(["Armleuchter", "Dämlack"]);
    expect(q("[data-hits]").textContent).toBe("2 von 5 Wörtern stehen auch in Körper.");
    pill("geld").click();
    expect(visibleWords()).toEqual(["Armleuchter", "Aas", "Dämlack"]);
    expect(q("[data-hits]").textContent).toBe("3 von 5 Wörtern stehen auch in Körper oder Geld.");
    search("dumm");
    expect(q("[data-hits]").textContent).toBe(
      "2 von 5 Wörtern passen zu „dumm“ und stehen auch in Körper oder Geld.",
    );
    expect(new URLSearchParams(location.search).get("auch")).toBe("koerper,geld");
  });

  it("shows the empty state without the bar, and resets from it", async () => {
    await mount();
    search("Pfannkuchen");
    expect(visibleWords()).toEqual([]);
    expect(q("[data-empty]").hidden).toBe(false);
    expect(q("[data-empty-q]").textContent).toBe("Pfannkuchen");
    expect(q<HTMLAnchorElement>("[data-global]").getAttribute("href")).toBe("/wort?q=Pfannkuchen");
    expect(q("[data-abc]").hidden).toBe(true);
    q("[data-reset]").click();
    expect(visibleWords()).toHaveLength(5);
    expect(q("[data-empty]").hidden).toBe(true);
    expect(location.search).toBe("");
  });

  it("restores search and pills from the address", async () => {
    await mount("/themen/schimpf?q=dumm&auch=koerper,unbekannt");
    expect(q<HTMLInputElement>("[data-q]").value).toBe("dumm");
    expect(pill("koerper").getAttribute("aria-pressed")).toBe("true");
    expect(visibleWords()).toEqual(["Armleuchter", "Dämlack"]);
  });

  it("clears the search with the clear button", async () => {
    await mount("/themen/schimpf?q=dumm");
    q("[data-clear]").click();
    expect(q<HTMLInputElement>("[data-q]").value).toBe("");
    expect(visibleWords()).toHaveLength(5);
    expect(document.activeElement).toBe(q("[data-q]"));
  });

  it("jumps to a letter: scroll, focus on its heading, hash in the address, current letter", async () => {
    await mount();
    q('.letters a[data-letter="D"]').click();
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
    expect(document.activeElement).toBe(q("#h-D"));
    expect(location.hash).toBe("#b-D");
    expect(q('.letters a[data-letter="D"]').getAttribute("aria-current")).toBe("location");
    expect(q("[data-cur-letter]").textContent).toBe("D");
    expect(q("[data-cur-unit]").textContent).toBe("Wörter");
  });

  it("follows the scroll position through the observer", async () => {
    await mount();
    expect(observed.map((s) => s.id)).toEqual(["b-A", "b-D"]);
    ioCallback(
      [{ isIntersecting: true, target: q("#b-D") } as unknown as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
    expect(q('.letters a[data-letter="D"]').getAttribute("aria-current")).toBe("location");
    expect(q('.letters a[data-letter="A"]').hasAttribute("aria-current")).toBe(false);
  });

  it("drops a section that leaves the band from the current letter's candidates", async () => {
    await mount();
    const entry = (id: string, isIntersecting: boolean) =>
      ({ isIntersecting, target: q(id) }) as unknown as IntersectionObserverEntry;
    ioCallback([entry("#b-D", true)], {} as IntersectionObserver);
    expect(q('.letters a[data-letter="D"]').getAttribute("aria-current")).toBe("location");
    ioCallback([entry("#b-D", false), entry("#b-A", true)], {} as IntersectionObserver);
    expect(q('.letters a[data-letter="A"]').getAttribute("aria-current")).toBe("location");
  });

  it("settles the current letter on scroll when no section crosses the band any more", async () => {
    await mount();
    const band = (el: string, top: number) =>
      Object.assign(q(el), { getBoundingClientRect: () => ({ top }) as DOMRect });
    // A and D both in the band: mid-jump A still reaches up to it, so A stays current.
    band("#b-A", -400);
    band("#b-D", 300);
    ioCallback(
      [q("#b-A"), q("#b-D")].map((target) => ({ isIntersecting: true, target })) as never,
      {} as IntersectionObserver,
    );
    expect(q('.letters a[data-letter="A"]').getAttribute("aria-current")).toBe("location");
    // The jump ends with D right under the bar, without an observer callback.
    band("#b-D", 0);
    dom.window.dispatchEvent(new dom.window.Event("scroll"));
    vi.advanceTimersByTime(16);
    expect(q('.letters a[data-letter="D"]').getAttribute("aria-current")).toBe("location");
  });

  it("opens and closes the A–Z grid: button, Escape, tap outside, letter choice", async () => {
    await mount();
    const az = q<HTMLButtonElement>("[data-az]");
    az.click();
    expect(az.getAttribute("aria-expanded")).toBe("true");
    expect(q("[data-raster]").hidden).toBe(false);
    document.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: "Escape" }));
    expect(q("[data-raster]").hidden).toBe(true);
    expect(document.activeElement).toBe(az);
    az.click();
    document.body.dispatchEvent(new dom.window.Event("pointerdown", { bubbles: true }));
    expect(az.getAttribute("aria-expanded")).toBe("false");
    az.click();
    q('[data-raster] a[data-letter="A"]').click();
    expect(q("[data-raster]").hidden).toBe(true);
    expect(document.activeElement).toBe(q("#h-A"));
  });

  it("measures only the closed bar, and before a jump from the grid", async () => {
    await mount();
    const nav = q("[data-abc]");
    const raster = q("[data-raster]");
    let closed = 56;
    Object.defineProperty(nav, "offsetHeight", { get: () => (raster.hidden ? closed : 330) });
    const bar = () => document.documentElement.style.getPropertyValue("--thema-bar-height");
    roCallback();
    expect(bar()).toBe("56px");
    q("[data-az]").click();
    roCallback(); // the open grid grows the nav: not the bar height
    expect(bar()).toBe("56px");
    closed = 60; // the closed bar changed while the grid was open
    let atJump = "";
    scrollIntoView.mockImplementationOnce(() => (atJump = bar()));
    q('[data-raster] a[data-letter="D"]').click();
    expect(atJump).toBe("60px");
  });

  it("marks matches in a decomposed umlaut and repaints only rows that change", async () => {
    await mount();
    const dussel = q('[data-entry] a[href="/wort/dussel"]');
    const before = dussel.firstChild;
    search("dumm");
    expect(
      q('[data-entry] a[href="/wort/armleuchter"]').closest("[data-entry]")!.innerHTML,
    ).toContain("<mark>dumm</mark>");
    expect(dussel.firstChild).toBe(before); // no match then or now: untouched
    search("du");
    expect(dussel.innerHTML).toBe("<mark>Du</mark>ssel");
  });

  describe("Matomo (docs/claude/website-tracking.md)", () => {
    it("counts everything typed in one go once with its hits, not a restored address", async () => {
      await mount("/themen/schimpf?q=dumm");
      vi.advanceTimersByTime(20_000);
      expect(setMatomoSearch).not.toHaveBeenCalled();
      search("aas");
      search("aasx"); // typed on: only the last one counts
      vi.advanceTimersByTime(10_000);
      expect(setMatomoSearch).toHaveBeenCalledExactlyOnceWith("aasx", "Thema Search", 0);
      search("du");
      search(""); // cleared before anyone could read the hits: nothing
      vi.advanceTimersByTime(10_000);
      expect(setMatomoSearch).toHaveBeenCalledTimes(1);
      search("dumm");
      stop!(); // leaving the page counts the open search
      stop = undefined;
      expect(setMatomoSearch).toHaveBeenLastCalledWith("dumm", "Thema Search", expect.any(Number));
    });

    it("tracks pills, the reset, letter jumps and the way out of an empty search", async () => {
      await mount();
      pill("koerper").click();
      pill("koerper").click();
      q('nav a[data-letter="D"]').click();
      search("zzz");
      q("[data-global]").click();
      q("[data-reset]").click();
      expect(trackEvent.mock.calls).toEqual([
        ["Thema", "Filter changed", "auch:koerper"],
        ["Thema", "Filter changed", "auch:koerper:off"],
        ["Thema", "Alphabet jump", "D"],
        ["Thema", "Global search from empty", ""],
        ["Thema", "Filter changed", "reset"],
      ]);
    });

    it("names the block of an internal link", async () => {
      await mount();
      q('[data-entry] a[href="/wort/aas"]').click();
      expect(trackEvent).toHaveBeenCalledExactlyOnceWith("Thema", "Internal link", "liste");
    });
  });

  it("moves to the search field with the magnifier", async () => {
    await mount();
    q("[data-find]").click();
    expect(document.activeElement).toBe(q("[data-q]"));
    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: "auto",
      block: "center",
    });
  });
});
