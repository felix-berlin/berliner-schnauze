import {
  applyMajorOnly,
  initChangelogOverview,
  majorOnlyUrl,
  revealTarget,
} from "@lib/changelogOverview.ts";
// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const page = () => {
  document.body.innerHTML = `
    <nav><a data-year-link href="#j2026" aria-current="location">2026</a><a data-year-link href="#j2025">2025</a></nav>
    <button data-changelog-switch role="switch" aria-checked="false" hidden>Nur größere Änderungen</button>
    <section id="j2026">
      <div data-month id="nov"><ul>
        <li data-kind="major" id="v6.0.0"></li><li data-kind="patch" id="v5.2.1"></li>
      </ul></div>
      <div data-month id="okt"><ul><li data-kind="patch" id="v4.0.1"></li></ul></div>
    </section>
    <details id="j2025"><summary>2025</summary><div data-month><ul><li data-kind="minor" id="v3.22.0"></li></ul></div></details>`;
};

beforeEach(() => {
  // jsdom has no layout, so no scrollIntoView.
  Element.prototype.scrollIntoView = vi.fn();
  page();
  history.replaceState(null, "", "/changelog");
});

const el = (id: string) => document.getElementById(id)!;
const button = () => document.querySelector<HTMLButtonElement>("[data-changelog-switch]")!;

describe("applyMajorOnly", () => {
  it("hides patches and months left empty, and sets aria-checked", () => {
    applyMajorOnly(document, true);
    expect(button().getAttribute("aria-checked")).toBe("true");
    expect(el("v5.2.1").hidden).toBe(true);
    expect(el("v6.0.0").hidden).toBe(false);
    expect(el("nov").hidden).toBe(false);
    expect(el("okt").hidden).toBe(true);
  });

  it("shows everything again when switched off", () => {
    applyMajorOnly(document, true);
    applyMajorOnly(document, false);
    expect(button().getAttribute("aria-checked")).toBe("false");
    expect(el("v5.2.1").hidden).toBe(false);
    expect(el("okt").hidden).toBe(false);
  });
});

describe("majorOnlyUrl", () => {
  it("adds and removes ?nur=groesser and keeps the hash", () => {
    expect(majorOnlyUrl("https://x.test/changelog#j2025", true)).toBe(
      "https://x.test/changelog?nur=groesser#j2025",
    );
    expect(majorOnlyUrl("https://x.test/changelog?nur=groesser", false)).toBe(
      "https://x.test/changelog",
    );
  });
});

describe("switch", () => {
  it("shows the switch, toggles patches on click and writes the state to the address", () => {
    initChangelogOverview(document);
    expect(button().hidden).toBe(false);

    button().click();
    expect(button().getAttribute("aria-checked")).toBe("true");
    expect(el("v5.2.1").hidden).toBe(true);
    expect(location.search).toBe("?nur=groesser");

    button().click();
    expect(button().getAttribute("aria-checked")).toBe("false");
    expect(location.search).toBe("");
  });

  it("starts switched on with ?nur=groesser in the address", () => {
    history.replaceState(null, "", "/changelog?nur=groesser");
    initChangelogOverview(document);
    expect(button().getAttribute("aria-checked")).toBe("true");
    expect(el("v5.2.1").hidden).toBe(true);
  });
});

describe("year jumps", () => {
  it("opens a closed year from #j<year> on load and focuses its summary", () => {
    history.replaceState(null, "", "/changelog#j2025");
    initChangelogOverview(document);
    expect((el("j2025") as HTMLDetailsElement).open).toBe(true);
    expect(document.activeElement).toBe(el("j2025").querySelector("summary"));
  });

  it("opens the year around a #v<version> deep link", () => {
    expect(revealTarget(document, "#v3.22.0")).toBe(el("v3.22.0"));
    expect((el("j2025") as HTMLDetailsElement).open).toBe(true);
  });

  it("opens the year on a jump link click, marks the link current and leaves the navigation to the browser", async () => {
    initChangelogOverview(document);
    const link = document.querySelector<HTMLAnchorElement>('a[href="#j2025"]')!;
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    link.dispatchEvent(click);
    expect((el("j2025") as HTMLDetailsElement).open).toBe(true);
    expect(link.getAttribute("aria-current")).toBe("location");
    expect(document.querySelector('a[href="#j2026"]')!.hasAttribute("aria-current")).toBe(false);
    await new Promise((resolve) => setTimeout(resolve));
    expect(document.activeElement).toBe(el("j2025").querySelector("summary"));
    // No preventDefault/pushState: the ClientRouter keeps its history index for Back and Forward.
    expect(click.defaultPrevented).toBe(false);
  });

  it("opens and scrolls to the year again on Back/Forward (hashchange)", () => {
    initChangelogOverview(document);
    history.replaceState(null, "", "/changelog#j2025");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    expect((el("j2025") as HTMLDetailsElement).open).toBe(true);
    expect(el("j2025").scrollIntoView).toHaveBeenCalled();
  });

  it("ignores a hash that names nothing or is malformed", () => {
    expect(revealTarget(document, "#%E0")).toBeUndefined();
    expect(() => {
      history.replaceState(null, "", "/changelog#%E0");
      initChangelogOverview(document);
    }).not.toThrow();
    expect(revealTarget(document, "#nichts")).toBeUndefined();
    expect(revealTarget(document, "")).toBeUndefined();
  });
});
