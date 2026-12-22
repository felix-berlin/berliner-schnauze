import { createComponent, render, renderSlot } from "astro/runtime/server/index.js";

/** Stands in for Layout.astro in a page test: only the page's own markup, no header, footer or CMS reads. */
export default createComponent(
  (result, _props, slots) => render`${renderSlot(result, slots.default)}`,
);
