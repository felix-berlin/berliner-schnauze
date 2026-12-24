/** Builders for the Lexical editor JSON of Payload rich text fields. */
export const text = (value: string, format = 0) => ({
  detail: 0,
  format,
  mode: "normal",
  style: "",
  text: value,
  type: "text",
  version: 1,
});

export const node = (type: string, children: unknown[] = [], extra = {}) => ({
  children,
  direction: "ltr" as const,
  format: "" as const,
  indent: 0,
  type,
  version: 1,
  ...extra,
});

export const state = (...children: unknown[]) => ({ root: node("root", children) });
