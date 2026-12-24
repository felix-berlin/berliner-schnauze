/** The result shape of an MCP tool: one JSON text block, `isError` only when set. */
export const textResult = (body: unknown, isError = false) => ({
  content: [{ type: "text" as const, text: JSON.stringify(body) }],
  ...(isError && { isError: true }),
});

type PluginResponse = { content: { text: string; type: string }[] };

/** What the plugin's create and update tools start their success text with; errors and reads never match. */
const WRITTEN = /^(Document updated|Resource created|Global "[^"]+" updated) successfully/;
/** Smaller answers (short docs, or a caller that set `select`) stay as they are. */
const RECEIPT_FROM = 2000;

/**
 * `overrideResponse` of the plugin tools: a write answers with the whole document the caller just sent (a post is
 * ~8000 tokens), so a large one becomes a receipt. After a plugin update that rewords the text, the full answer returns.
 */
export const writeReceipt = (
  response: PluginResponse,
  doc: Record<string, unknown>,
): PluginResponse => {
  const text = response.content[0]?.text ?? "";
  const heading = WRITTEN.exec(text)?.[0];
  if (!heading || text.length < RECEIPT_FROM) return response;
  const { id, slug, version, _status, updatedAt } = doc;
  const receipt = JSON.stringify({ id, slug, version, _status, updatedAt });
  return {
    content: [{ type: "text", text: `${heading} (gekürzt, Inhalt mit find lesen): ${receipt}` }],
  };
};
