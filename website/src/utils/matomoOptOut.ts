// Own-code Matomo opt-out (a cookie on this site, so it also works where the opt-out iframe's third-party cookie
// is blocked). matomo.js checks `mtm_consent_removed` before every request, even with disableCookies (the one cookie
// it still reads), and queues instead of sending while it exists. Opting out therefore stops a running tracker at
// once; opting back in is picked up by the next full page load.
const REMOVED = "mtm_consent_removed";
const THIRTY_YEARS = 946_080_000_000;
// A full day back: `expires` has whole seconds, and WebKit still returns a cookie that expired this very second.
const EXPIRED = -86_400_000;

// document.cookie throws in sandboxed frames and some hardened browsers: treat that as "cannot store".
const readCookie = (): boolean => {
  try {
    return document.cookie.split("; ").some((c) => c.startsWith(`${REMOVED}=`));
  } catch {
    return false;
  }
};

const writeCookie = (value: string, msToExpire: number) => {
  const secure = location.protocol === "https:" ? ";Secure" : "";
  const expires = new Date(Date.now() + msToExpire).toUTCString();
  try {
    document.cookie = `${REMOVED}=${value};expires=${expires};path=/;SameSite=Lax${secure}`;
  } catch {
    // verified by the caller through readCookie
  }
};

export const isTracked = () => !readCookie();

/** Sets or clears the opt-out; false when the browser did not keep the cookie. */
export const setTracked = (tracked: boolean): boolean => {
  // matomo.js ignores an empty value, so the cookie carries a timestamp.
  writeCookie(tracked ? "" : String(Date.now()), tracked ? EXPIRED : THIRTY_YEARS);
  return isTracked() === tracked;
};

export const TEXTS = {
  failed: [
    "",
    "Dein Browser lässt das Speichern nicht zu. Erlaube Cookies und versuch es noch mal.",
  ],
  off: ["Aus.", " Dein Besuch wird nicht gezählt."],
  on: ["An.", " Schalte es hier aus, wenn du nicht mitgezählt werden willst."],
} as const;

/** Adds the switch once, in place of the server-rendered fallback line. */
const build = (root: HTMLElement) => {
  const box = document.createElement("input");
  box.type = "checkbox";
  box.className = "c-input c-input--checkbox c-switch"; // the house switch
  box.dataset.size = "lg";
  box.role = "switch";
  box.id = "matomo-track-visits";
  box.setAttribute("aria-describedby", "matomo-track-state");
  const label = document.createElement("label");
  label.append(box, " Meinen Besuch mitzählen");
  const state = document.createElement("p");
  state.id = "matomo-track-state";
  state.setAttribute("aria-live", "polite");
  box.addEventListener("change", () => renderMatomoOptOut(root, !setTracked(box.checked)));
  root.querySelector(".fallback")?.remove();
  root.append(label, state);
  return box;
};

/** Draws the switch into `root`, updating it in place so focus stays; safe to call again after a page swap. */
export const renderMatomoOptOut = (root: HTMLElement, failed = false) => {
  const box = root.querySelector("input") ?? build(root);
  box.checked = isTracked();
  const [lead, rest] = TEXTS[failed ? "failed" : box.checked ? "on" : "off"];
  const strong = document.createElement("strong");
  strong.textContent = lead;
  root.querySelector("p")!.replaceChildren(strong, rest);
};

/** Draws the switch into `#matomo-opt-out` now and after every ClientRouter page swap. */
export const initMatomoOptOut = () => {
  const render = () => {
    const root = document.getElementById("matomo-opt-out");
    if (root) renderMatomoOptOut(root);
  };
  render();
  document.addEventListener("astro:page-load", render);
  // A page restored by Back may have been switched off elsewhere meanwhile.
  window.addEventListener("pageshow", render);
};
