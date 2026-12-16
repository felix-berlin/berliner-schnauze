#!/usr/bin/env node
/**
 * One-time import of docs/user-changelog/*.md into the Payload collection `changelogs`, as drafts, through the MCP tool
 * writeChangelog (idempotent: an existing version gets its latest draft replaced, so it may run again).
 * Publishing stays a separate, approved publishDocs call.
 *
 * Usage (target and key as for the Claude MCP client; never commit the key):
 *   PAYLOAD_MCP_URL=http://localhost:$CMS_PORT/api/mcp PAYLOAD_MCP_KEY=… node scripts/import-changelogs.ts [--dry-run]
 */

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DIR = join(import.meta.dirname, "../docs/user-changelog");
const DRY_RUN = process.argv.includes("--dry-run");

export type Entry = {
  description?: string;
  markdown: string;
  releaseDate: string;
  title: string;
  version: string;
};

/** Frontmatter (flat `key: "value"` lines) and body of one changelog file. */
export const parseChangelog = (source: string): Entry => {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
  if (!match) throw new Error("no frontmatter");
  const fields: Record<string, string> = {};
  for (const line of match[1]!.split("\n")) {
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (kv) fields[kv[1]!] = kv[2]!.replace(/^"(.*)"$/, "$1").replaceAll('\\"', '"');
  }
  const { description, releaseDate, title, version } = fields;
  if (!version || !releaseDate || !title) throw new Error("version, releaseDate or title missing");
  return { description, markdown: match[2]!.trim(), releaseDate, title, version };
};

const callTool = async (url: string, key: string, args: Entry) => {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json, text/event-stream",
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: args.version,
      method: "tools/call",
      params: { name: "writeChangelog", arguments: args },
    }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 300)}`);
  // The transport answers plain JSON or one SSE `data:` line.
  const body = JSON.parse(/^data: (.*)$/m.exec(text)?.[1] ?? text);
  const out = body.result?.content?.[0]?.text ?? JSON.stringify(body.error);
  return { ok: !body.result?.isError && !body.error, out: String(out) };
};

const main = async () => {
  const url = process.env.PAYLOAD_MCP_URL;
  const key = process.env.PAYLOAD_MCP_KEY;
  if (!DRY_RUN && (!url || !key))
    throw new Error("PAYLOAD_MCP_URL and PAYLOAD_MCP_KEY must be set");
  const files = readdirSync(DIR).filter((f) => f.endsWith(".md"));
  let failed = 0;
  for (const file of files) {
    // One bad file or response must not end the run: count it and go on, the summary says how many failed.
    try {
      const entry = parseChangelog(readFileSync(join(DIR, file), "utf8"));
      if (`v${entry.version}.md` !== file)
        throw new Error(`version ${entry.version} does not match`);
      if (DRY_RUN) {
        console.info(`${entry.version}  ${entry.releaseDate}  ${entry.title}`);
        continue;
      }
      // oxlint-disable-next-line no-await-in-loop -- one after another, the CMS writes each in its own transaction
      const { ok, out } = await callTool(url!, key!, entry);
      if (!ok) throw new Error(out);
      console.info(`ok   ${entry.version}`);
    } catch (error) {
      failed += 1;
      console.error(`FAIL ${file}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  console.info(`${files.length} files, ${failed} failed${DRY_RUN ? " (dry run)" : ""}`);
  if (failed) process.exitCode = 1;
};

if (import.meta.main) await main();
