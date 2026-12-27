/**
 * Prints the JavaScript a page loads, in KB as delivered (Brotli): every script and island of its HTML with all static
 * imports. Dynamic imports (search panel, share dialog, ...) are left out: they load on use.
 *   node scripts/js-budget.mjs http://localhost:4321/wort/aasen
 */
const page = process.argv[2];
const load = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.text();
};
const html = await load(page);
const queue = new Set(
  [...html.matchAll(/["'(](\/_astro\/[\w./-]+\.js)/g)].map(([, path]) => new URL(path, page).href),
);
let bytes = 0;
// A Set iterates over entries added meanwhile: this walks the whole import graph once.
for (const url of queue) {
  // oxlint-disable-next-line no-await-in-loop -- one file names the next
  const code = await load(url);
  for (const [, path] of code.matchAll(/(?:from|import)\s*["'](\.{1,2}\/[^"']+\.js)["']/g))
    queue.add(new URL(path, url).href);
  // oxlint-disable-next-line no-await-in-loop -- same
  const response = await fetch(url, { headers: { "Accept-Encoding": "br" } });
  const size = Number(response.headers.get("content-length"));
  // Without this a file without a length would count as 0 and pass the budget.
  if (!response.ok || !size || response.headers.get("content-encoding") !== "br")
    throw new Error(`${url}: no Brotli size (${response.status})`);
  bytes += size;
}
if (!queue.size) throw new Error(`${page}: no scripts found`);
console.log(Math.ceil(bytes / 1024));
