/** The result shape of an MCP tool: one JSON text block, `isError` only when set. */
export const textResult = (body: unknown, isError = false) => ({
  content: [{ type: "text" as const, text: JSON.stringify(body) }],
  ...(isError && { isError: true }),
});

type PluginResponse = { content: { text: string; type: string }[]; isError?: boolean };

/** What the plugin's tools start a failure with; they send it as a normal answer. */
const FAILED = /^(Error\b|❌)/;

/** What the plugin's create and update tools start their success text with; errors and reads never match. */
const WRITTEN = /^(Document updated|Resource created|Global "[^"]+" updated) successfully/;
/** Smaller answers (short docs, or a caller that set `select`) stay as they are. */
const RECEIPT_FROM = 2000;

/** What the plugin's update tool starts the answer of an update by `where` with. */
const BULK_WRITTEN = "Multiple documents updated";

/** An update by `where` answers with every whole document: the ids are enough, but each error must stay. */
const bulkReceipt = (text: string, docs: Record<string, unknown>[], errors: unknown) =>
  text.length < RECEIPT_FROM
    ? null
    : `${text.slice(0, text.indexOf("\n---"))}\n${JSON.stringify({ ids: docs.map((d) => d.id), errors })}`;

/** From this size on, a list read without `select` loses its long fields. */
const LIST_FROM = 10_000;
const FIELD_MAX = 500;

/**
 * A list of whole documents (ten posts are ~78,000 tokens) without the long rich text and rows. Only without `select`:
 * a document then has both timestamps. A single document stays whole.
 */
const shortenList = (text: string, docs: Record<string, unknown>[]): string | null => {
  if (docs.length < 2 || text.length < LIST_FROM) return null;
  if (!docs.every((doc) => doc.createdAt && doc.updatedAt)) return null;
  const rows = docs.map((doc) =>
    JSON.stringify(doc, (key, value: unknown) => {
      if (!key || value === null || typeof value !== "object") return value;
      const { length } = JSON.stringify(value);
      return length > FIELD_MAX ? `[gekürzt, ${length} Zeichen]` : value;
    }),
  );
  const heading = text.slice(0, text.indexOf("\n\n"));
  return `${heading}\nLange Felder gekürzt: mit select (ohne createdAt/updatedAt) nur die nötigen Felder lesen, oder ein Dokument ganz über id.\n${rows.join("\n")}`;
};

/**
 * `overrideResponse` of the plugin tools. A failure is marked as one. A long list read is shortened (above). A write answers with the whole
 * document the caller just sent (a post is ~8000 tokens), so a large one becomes a receipt. After a plugin update that rewords the text, the full answer returns.
 */
export const shortAnswer = (
  response: PluginResponse,
  doc: Record<string, unknown>,
): PluginResponse => {
  const text = response.content[0]?.text ?? "";
  if (FAILED.test(text)) return { ...response, isError: true };
  if (Array.isArray(doc.docs)) {
    const docs = doc.docs as Record<string, unknown>[];
    const short = text.startsWith(BULK_WRITTEN)
      ? bulkReceipt(text, docs, doc.errors)
      : shortenList(text, docs);
    return short ? { content: [{ type: "text", text: short }] } : response;
  }
  const heading = WRITTEN.exec(text)?.[0];
  if (!heading || text.length < RECEIPT_FROM) return response;
  const { id, slug, version, _status, updatedAt } = doc;
  const receipt = JSON.stringify({ id, slug, version, _status, updatedAt });
  return {
    content: [
      {
        type: "text",
        text: `${heading} (gekürzt; den Entwurf lesen: find mit draft: true, bei Globals readGlobalDraft): ${receipt}`,
      },
    ],
  };
};
