/**
 * Load and leak test of the production image against a local database of production size.
 *
 *   pnpm build:local                                  # dist/; all steps: docs/performance-baseline.md
 *   pnpm --filter payload-app seed:e2e && pnpm --filter payload-app seed:load
 *   node scripts/load-test.mjs [--rounds 5] [--crawl] [--profile <dir>] [--memory 768m] [--heap 320]
 *        [--image <tag>]   # a prebuilt image instead of `docker build website`
 *        [--env KEY=VALUE]...   # try a runtime setting
 *
 * Prints JSON: per route latency (first and repeated requests), throughput and SQL statements per request, then memory
 * after a forced GC per round. Exits 1 when the heap still grows by more than 5 % over the last three rounds,
 * the container ran out of memory or a route failed. Needs Docker, `DATABASE_URL` (a name ending in _e2e) and, for the SQL counts, the pg_stat_statements extension.
 */
import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { Agent, request } from "node:http";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values: args } = parseArgs({
  options: {
    crawl: { type: "boolean" },
    env: { default: [], multiple: true, type: "string" },
    heap: { default: "320", type: "string" },
    image: { type: "string" },
    memory: { default: "768m", type: "string" },
    profile: { type: "string" },
    rounds: { default: "5", type: "string" },
  },
});

const rounds = Number(args.rounds);
if (!(rounds >= 3))
  throw new Error("--rounds must be at least 3: the leak check compares the last three");

const databaseUrl = process.env.DATABASE_URL ?? "";
if (!/@(localhost|127\.0\.0\.1):\d+\/\w+_e2e$/.test(databaseUrl))
  throw new Error("DATABASE_URL must be a local throwaway database whose name ends in _e2e");

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const NAME = "bs-load-web";
const PORT = 4399;
const PROBE_PORT = 4398;
const BASE = `http://127.0.0.1:${PORT}`;
const docker = (...params) => execFileSync("docker", params, { encoding: "utf8" }).trim();

// pg belongs to Payload's adapter; the site has no dependency of its own on it.
const payloadRequire = createRequire(new URL("../../payload/package.json", import.meta.url));
const { Client } = createRequire(payloadRequire.resolve("@payloadcms/db-postgres"))("pg");
const db = new Client({ connectionString: databaseUrl });
await db.connect();
const { rows: extension } = await db.query(
  "select 1 from pg_extension where extname = 'pg_stat_statements'",
);
if (!extension.length) console.error("No SQL counts: pg_stat_statements is not installed");
const statements = async () => {
  if (!extension.length) return undefined;
  const { rows } = await db.query(
    "select sum(calls) as n from pg_stat_statements where query !~ 'pg_stat_statements'",
  );
  return Number(rows[0].n);
};

const agent = new Agent({ keepAlive: true });
let visitor = 0;
/** Milliseconds until the last byte. Not `fetch`: it would decompress the body and count that as server time. */
const get = (path) =>
  new Promise((resolve, reject) => {
    visitor++; // a new visitor per request: the rate limits count by address
    const started = performance.now();
    const headers = {
      Accept: "text/html",
      "Accept-Encoding": "br",
      "X-Forwarded-For": `10.${(visitor >> 16) & 255}.${(visitor >> 8) & 255}.${visitor & 255}`,
    };
    request(BASE + path, { agent, headers }, (response) => {
      response.resume();
      response.on("error", reject);
      response.on("end", () =>
        response.statusCode === 200
          ? resolve(performance.now() - started)
          : reject(new Error(`${path}: ${response.statusCode}`)),
      );
    })
      .on("error", reject)
      .end();
  });

const run = async (paths, parallel) => {
  const times = [];
  const queue = paths.values();
  let failure;
  await Promise.all(
    Array.from({ length: parallel }, async () => {
      for (const path of queue) {
        // All workers stop at the first error, so none runs on into the next suite.
        if (failure) return;
        try {
          times.push(await get(path));
        } catch (error) {
          failure ??= error;
        }
      }
    }),
  );
  if (failure) throw failure;
  return times;
};
const percentile = (times, p) =>
  Math.round(times.toSorted((a, b) => a - b)[Math.ceil(times.length * p) - 1] * 10) / 10;

const measure = async (paths, parallel) => {
  const before = await statements();
  const started = performance.now();
  const times = await run(paths, parallel);
  const seconds = (performance.now() - started) / 1000;
  const after = await statements();
  return {
    p50: percentile(times, 0.5),
    p95: percentile(times, 0.95),
    perSecond: Math.round(times.length / seconds),
    ...(after !== undefined && { sql: Math.round(((after - before) / times.length) * 10) / 10 }),
  };
};

const probe = async (path) => {
  const response = await fetch(`http://127.0.0.1:${PROBE_PORT}${path}`);
  if (!response.ok) throw new Error(`probe ${path}: ${await response.text()}`);
  return response.json();
};
const memory = async () => {
  const { arrayBuffers, external, heapUsed, rss } = await probe("/memory");
  const mb = (bytes) => Math.round(bytes / 1024 ** 2);
  return {
    buffers: mb(arrayBuffers),
    container: docker("stats", "--no-stream", "--format", "{{.MemUsage}}", NAME).split(" ")[0],
    external: mb(external),
    heap: mb(heapUsed),
    rss: mb(rss),
  };
};

const { rows } = await db.query(
  "select slug, berlinerisch from words where _status = 'published' order by id",
);
const slugs = rows.map((r) => r.slug);
if (slugs.length < 5000) throw new Error(`Only ${slugs.length} words: run seed:load first`);
/** `n` slugs from `offset` on, spread over all words. */
const some = (n, offset) =>
  Array.from({ length: n }, (_, i) => slugs[(offset + i * 37) % slugs.length]);
const queries = some(40, 5).map((slug) =>
  rows.find((r) => r.slug === slug).berlinerisch.slice(0, 5),
);

const image = args.image ?? docker("build", "-q", ROOT);
execFileSync("docker", ["rm", "-f", NAME], { stdio: "ignore" });
docker(
  ...["run", "-d", "--init", "--name", NAME, "--network", "host", "--memory", args.memory],
  ...["-v", `${ROOT}scripts/load-probe.mjs:/app/load-probe.mjs:ro`],
  ...["-e", `NODE_OPTIONS=--max-old-space-size=${args.heap}`, "-e", `PROBE_PORT=${PROBE_PORT}`],
  ...["-e", `DATABASE_URL=${databaseUrl}`, "-e", `PORT=${PORT}`, "-e", "HOST=127.0.0.1"],
  ...args.env.flatMap((pair) => ["-e", pair]),
  ...["-e", "IMAGOR_SECRET=load", "-e", "PAYLOAD_SECRET=load"],
  ...["-e", "PAYLOAD_SERVER_URL=http://localhost:3001", "-e", "OG_CACHE_DIR=/app/og-cache"],
  ...[image, "--import", "/app/load-probe.mjs", "server/index.mjs"],
);

const report = { args, node: process.version };
try {
  for (let i = 0; ; i++) {
    if (await get("/ping").catch(() => false)) break;
    if (i > 60) throw new Error(`web did not start:\n${docker("logs", NAME)}`);
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  const started = performance.now();
  await get("/wort?q=kiez"); // the last step of the server's own warm-up: words, index and search db are there
  report.warmUpMs = Math.round(performance.now() - started);
  report.memoryStart = await memory();

  // Many first renders for a stable figure; the page cache (500) still holds the last 200 of them.
  const words = some(800, 0).map((slug) => `/wort/${slug}`);
  const repeat = (path, n) => Array(n).fill(path);
  const suites = {
    "word page, first": [words, 4],
    "word page, cached": [words.slice(-200), 16],
    "start page, cached": [repeat("/", 200), 16],
    "word list, cached": [repeat("/wort", 60), 8],
    "search, one at a time": [queries.map((q) => `/wort?q=${encodeURIComponent(q)}`), 1],
    "search, parallel": [queries.map((q) => `/wort?q=${encodeURIComponent(q)}`), 8],
    "search index": [repeat("/api/search/index.json", 40), 4],
    "stories, first": [some(100, 3).map((slug) => `/api/stories?word=${slug}`), 4],
    "og image, first": [some(10, 11).map((slug) => `/og/${slug}.png`), 2],
  };
  report.routes = {};
  for (const [name, [paths, parallel]] of Object.entries(suites)) {
    if (args.profile) await probe("/profile/start");
    report.routes[name] = await measure(paths, parallel).catch((error) => ({
      error: String(error),
    }));
    if (args.profile) {
      await mkdir(args.profile, { recursive: true });
      const file = `${args.profile}/${name.replaceAll(/\W+/g, "-")}.cpuprofile`;
      await writeFile(file, JSON.stringify(await probe("/profile/stop")));
    }
  }
  report.memoryAfterRoutes = await memory();

  if (args.crawl) {
    report.crawl = await measure(
      slugs.map((slug) => `/wort/${slug}`),
      8,
    );
    report.memoryAfterCrawl = await memory();
  }

  // Equal rounds with an editor's change in each: it empties the page cache and rebuilds the search index.
  report.rounds = [];
  for (let round = 0; round < rounds; round++) {
    await db.query("update words set updated_at = now() where slug = $1", [slugs[round]]);
    await db.query("update cache_stamp set changed_at = now()");
    await new Promise((resolve) => setTimeout(resolve, 2100)); // the stamp is read every 2 s
    await run(
      [
        ...some(500, 0).map((slug) => `/wort/${slug}`),
        ...repeat("/", 20),
        ...queries.slice(0, 10).map((q) => `/wort?q=${encodeURIComponent(q)}`),
      ],
      8,
    );
    report.rounds.push(await memory());
  }
  const heaps = report.rounds.slice(-3).map((r) => r.heap);
  report.heapGrowthPercent = Math.round((heaps.at(-1) / heaps[0] - 1) * 1000) / 10;
  report.oomKilled = docker("inspect", "-f", "{{.State.OOMKilled}}", NAME) === "true";
  const failed = Object.values(report.routes).some((route) => route.error);
  if (report.heapGrowthPercent > 5 || report.oomKilled || failed) process.exitCode = 1;
} finally {
  console.log(JSON.stringify(report, null, 2));
  docker("rm", "-f", NAME);
  agent.destroy();
  await db.end();
}
