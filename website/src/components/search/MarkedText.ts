import type { TextPart } from "@utils/homeSearch.ts";
import type { FunctionalComponent } from "vue";

import { h } from "vue";

/** Text with the matched parts in `<mark>`. Functional: a virtual list row gets no extra instance. */
const MarkedText: FunctionalComponent<{ parts: TextPart[] }> = ({ parts }) =>
  parts.map((part) => (part.mark ? h("mark", part.text) : part.text));
MarkedText.props = ["parts"];

export default MarkedText;
