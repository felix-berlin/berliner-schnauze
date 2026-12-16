import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { lexicalToMarkdown, markdownToLexical } from "../src/lib/mcpChangelog";
import { getTestPayload } from "./helpers/payload";

const DIR = join(import.meta.dirname, "../../docs/user-changelog");
const files = (() => {
  try {
    return readdirSync(DIR).filter((f) => f.endsWith(".md"));
  } catch (error) {
    // The folder goes away once the import is done; any other error must fail, not skip.
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
})();
/** The body below the frontmatter. */
const body = (file: string) =>
  readFileSync(join(DIR, file), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
const norm = (md: string) => md.replace(/\s+/g, " ").trim();

describe.skipIf(files.length === 0)("changelog markdown round trip", () => {
  it.each(files)("%s survives markdown -> lexical -> markdown", async (file) => {
    const { config } = await getTestPayload();
    const md = body(file);
    const state = await markdownToLexical(config, md);
    if (/^---$/m.test(md))
      expect(state.root.children.some((n) => n.type === "horizontalrule")).toBe(true);
    expect(norm(await lexicalToMarkdown(config, state))).toBe(norm(md));
  });
});
