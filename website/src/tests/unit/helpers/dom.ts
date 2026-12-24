import type { VueWrapper } from "@vue/test-utils";

/** The button with exactly this text; throws instead of handing back undefined. */
export const buttonByText = (w: Pick<VueWrapper, "findAll">, text: string) => {
  const button = w.findAll("button").find((b) => b.text() === text);
  if (!button) throw new Error(`no button ${text}`);
  return button;
};
