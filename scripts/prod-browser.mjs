#!/usr/bin/env node
import { mkdirSync } from "node:fs";
// Read-only browser screenshots of the production site behind its basic-auth gate. Started by prod-browser.sh, which
// injects PROD_BASIC_AUTH ("user:password") from Infisical at run time; it is never typed, printed or stored here.
// Allowlist, not denylist: only the options below and https URLs on berliner-schnauze.wtf (or a subdomain).
//   - the credential goes out as an Authorization header on requests to exactly https://berliner-schnauze.wtf (not a
//     subdomain, not a redirect target, not a third party) and is removed from the environment before the browser starts
//   - only GET/HEAD leave the browser (a form post or API write is aborted); no service workers
//   - the tracker (Matomo, pulse, Sentry, Turnstile) and every third-party script/xhr/beacon is aborted; the opt-out
//     cookie is set; the run fails if a tracker request still finishes. Third-party images/fonts/CSS may load.
//
// Usage: scripts/prod-browser.sh [options] <url-or-/path> <out.png> [<url-or-/path> <out.png> …]
//   --dark          emulate prefers-color-scheme: dark (default: light)
//   --full          full-page screenshot (default: the viewport)
//   --width N       viewport width, 320-2560 (default 1280)
//   --height N      viewport height, 400-4000 (default 900)
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";

const SITE = "berliner-schnauze.wtf";
const ORIGIN = `https://${SITE}`;
const URL_RE = /^https:\/\/([a-z0-9-]+\.)?berliner-schnauze\.wtf(\/[^\s#]*|\?[^\s#]*)?$/;
const TRACKER = /matomo|piwik|\.php(\?|$)|pulse\.|sentry|turnstile|challenges\.cloudflare/i;
const PASSIVE = new Set(["image", "font", "stylesheet", "media"]);

const die = (msg) => {
  console.error(`prod-browser: ${msg}`);
  process.exit(1);
};

// --- arguments (allowlist) ---
let dark = false;
let full = false;
let width = 1280;
let height = 900;
const jobs = [];
const args = process.argv.slice(2);
const num = (v, lo, hi, name) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < lo || n > hi) die(`${name} must be an integer ${lo}-${hi}`);
  return n;
};
while (args.length) {
  const a = args.shift();
  if (a === "--dark") dark = true;
  else if (a === "--full") full = true;
  else if (a === "--width") width = num(args.shift(), 320, 2560, "--width");
  else if (a === "--height") height = num(args.shift(), 400, 4000, "--height");
  else if (a.startsWith("-"))
    die(`option ${a} is not allowed (see the usage at the top of the script)`);
  else {
    const out = args.shift();
    if (!out || !out.endsWith(".png"))
      die(`each URL needs an output file ending in .png (got: ${out})`);
    const url = a.startsWith("/") ? ORIGIN + a : a;
    if (!URL_RE.test(url)) die(`the URL must be https://${SITE}/… (or a subdomain): ${a}`);
    jobs.push({ url, out: resolve(out) });
  }
}
if (!jobs.length) die("no <url> <out.png> given");

// --- credential: read once, then keep it out of the environment the browser inherits ---
const cred = process.env.PROD_BASIC_AUTH;
if (!cred || !cred.includes(":"))
  die("PROD_BASIC_AUTH missing (run through scripts/prod-browser.sh)");
delete process.env.PROD_BASIC_AUTH;
// Sent up front like curl does (the gate answers 403 before it ever asks, so httpCredentials would never fire), and
// only on requests to exactly ORIGIN: never on a subdomain, a redirect target or a third party.
const authorization = `Basic ${Buffer.from(cred).toString("base64")}`;

// @playwright/test is a website/ dependency; playwright-core is not hoisted.
const { chromium } = createRequire(new URL("../website/package.json", import.meta.url))(
  "@playwright/test",
);

const browser = await chromium.launch({ args: ["--no-proxy-server"], env: process.env });
const ctx = await browser.newContext({
  viewport: { width, height },
  locale: "de-DE",
  serviceWorkers: "block",
  // The design follows prefers-color-scheme (light-dark() tokens); the old `.dark` class is not the mechanism any more.
  colorScheme: dark ? "dark" : "light",
});
await ctx.addCookies([{ name: "mtm_consent_removed", value: String(Date.now()), url: ORIGIN }]);

const blocked = new Set();
const trackerFinished = [];
await ctx.route("**/*", (route) => {
  const req = route.request();
  const u = new URL(req.url());
  const own = u.hostname === SITE || u.hostname.endsWith(`.${SITE}`);
  const readOnly = req.method() === "GET" || req.method() === "HEAD";
  if (!readOnly || TRACKER.test(req.url()) || (!own && !PASSIVE.has(req.resourceType()))) {
    blocked.add(`${req.method()} ${req.resourceType()} ${u.hostname}`);
    return route.abort();
  }
  return u.origin === ORIGIN
    ? route.continue({ headers: { ...req.headers(), authorization } })
    : route.continue();
});

const page = await ctx.newPage();
page.on(
  "requestfinished",
  (r) => TRACKER.test(r.url()) && trackerFinished.push(new URL(r.url()).hostname),
);

let failed = false;
for (const { url, out } of jobs) {
  const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 }).catch((e) => {
    console.error(`prod-browser: ${url}: ${e.message.split("\n")[0]}`);
    return null;
  });
  if (!res) {
    failed = true;
    continue;
  }
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(800);
  mkdirSync(dirname(out), { recursive: true });
  await page.screenshot({ path: out, fullPage: full });
  console.log(`${res.status()} ${url} -> ${out}${dark ? " (dark)" : ""}`);
  if (res.status() >= 400) failed = true;
}

console.log(`blocked requests: ${blocked.size}`, [...blocked].slice(0, 8));
console.log(`tracker requests that finished (must be 0): ${trackerFinished.length}`);
await browser.close();
process.exit(failed || trackerFinished.length ? 1 : 0);
