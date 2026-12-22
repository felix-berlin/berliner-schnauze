import { describe, expect, it } from "vitest";

import { mcpAuditLine } from "../src/lib/mcpGuards";

describe("mcpAuditLine", () => {
  it("logs a finished tool call as metadata only", () => {
    const line = mcpAuditLine({
      type: "REQUEST_COMPLETED",
      method: "tools/call",
      status: "success",
      duration: 12,
      requestId: "r1",
      // the shape mcp-handler emits: the JSON-RPC request body as `result`
      result: {
        jsonrpc: "2.0",
        method: "tools/call",
        params: { name: "updateWords", arguments: { id: 7, berlinerisch: "geheim" } },
      },
    })!;
    expect(line).toContain('"tool":"updateWords"');
    expect(line).toContain('"id":7');
    expect(line).not.toContain("geheim");
  });

  it("skips everything but finished tool calls and errors", () => {
    expect(mcpAuditLine({ type: "REQUEST_RECEIVED", method: "tools/call" })).toBeNull();
    expect(mcpAuditLine({ type: "REQUEST_COMPLETED", method: "tools/list" })).toBeNull();
    expect(mcpAuditLine({ type: "SESSION_STARTED" })).toBeNull();
    expect(mcpAuditLine({ type: "ERROR", error: new Error("boom") })).toContain("boom");
  });

  it("logs the collection and the integer ids of a batch tool, nothing else", () => {
    const line = mcpAuditLine({
      type: "REQUEST_COMPLETED",
      method: "tools/call",
      status: "success",
      result: {
        params: {
          name: "publishDocs",
          arguments: { collection: "words", ids: [1, 2, "geheim"], note: "geheim" },
        },
      },
    })!;
    const logged = JSON.parse(line.replace("[mcp] ", ""));
    expect(logged).toMatchObject({ collection: "words", ids: [1, 2] });
    expect(line).not.toContain("geheim");
  });

  it("logs only the ids of the bulk tools' entries", () => {
    const logged = (args: object) => {
      const line = mcpAuditLine({
        type: "REQUEST_COMPLETED",
        method: "tools/call",
        result: { params: { name: "bulk", arguments: args } },
      })!;
      expect(line).not.toContain("geheim");
      return JSON.parse(line.replace("[mcp] ", ""));
    };
    expect(
      logged({
        merges: [{ target: 1, duplicates: [2, "geheim"] }, { target: "geheim" }, "geheim"],
      }),
    ).toMatchObject({ merges: [{ target: 1, duplicates: [2] }, {}] });
    expect(logged({ updates: [{ id: 3, set: { stress: "geheim" } }, null] })).toMatchObject({
      updates: [3],
    });
  });

  it("logs which global publishGlobal published", () => {
    const line = mcpAuditLine({
      type: "REQUEST_COMPLETED",
      method: "tools/call",
      status: "success",
      result: { params: { name: "publishGlobal", arguments: { global: "home" } } },
    })!;
    expect(line).toContain('"global":"home"');
  });

  it("ignores ids that are not an array and formats non-Error failures", () => {
    const line = mcpAuditLine({
      type: "REQUEST_COMPLETED",
      method: "tools/call",
      result: { params: { name: "publishDocs", arguments: { ids: "1,2" } } },
    })!;
    expect(JSON.parse(line.replace("[mcp] ", ""))).not.toHaveProperty("ids");
    expect(mcpAuditLine({ type: "ERROR", error: { code: 7 } })).toContain('{\\"code\\":7}');
  });
});
