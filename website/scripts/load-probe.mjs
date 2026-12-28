// Preloaded (`node --import`) into the server by scripts/load-test.mjs only, never in production: memory after a
// forced GC and CPU profiles over a small HTTP endpoint next to the site.

import { createServer } from "node:http";
import { Session } from "node:inspector/promises";
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import { isMainThread } from "node:worker_threads";

// The OG image worker inherits `--import`: a second probe would fail on the port and take the worker down.
if (isMainThread) await startProbe();

async function startProbe() {
  setFlagsFromString("--expose-gc");
  const gc = runInNewContext("gc");
  const session = new Session();
  session.connect();
  await session.post("Profiler.enable");

  const actions = {
    "/memory": async () => {
      // Twice: the first run only queues what finalizers and weak references release.
      gc();
      await new Promise((resolve) => setTimeout(resolve, 200));
      gc();
      return process.memoryUsage();
    },
    "/profile/start": async () => {
      await session.post("Profiler.start");
      return {};
    },
    "/profile/stop": async () => (await session.post("Profiler.stop")).profile,
  };

  createServer(async (req, res) => {
    const action = actions[req.url];
    if (!action) return res.writeHead(404).end();
    try {
      res.end(JSON.stringify(await action()));
    } catch (error) {
      res.writeHead(500).end(String(error));
    }
  })
    .listen(Number(process.env.PROBE_PORT), "127.0.0.1")
    .unref();
}
