/** The result shape of an MCP tool: one JSON text block, `isError` only when set. */
export const textResult = (body: unknown, isError = false) => ({
  content: [{ type: "text" as const, text: JSON.stringify(body) }],
  ...(isError && { isError: true }),
});
