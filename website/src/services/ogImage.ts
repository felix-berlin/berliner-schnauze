import type { Node, Renderer } from "@takumi-rs/core";

import berlinBold from "@/assets/fonts/Berlin-Bold.woff2?inline";
import berlin from "@/assets/fonts/Berlin.woff2?inline";
import bear from "@/assets/images/og-bear.png?inline";

// Share images „Nahaufnahme“ (docs/design/og-nahaufnahme/SPEC.md): the bear up close, the text left of its nose.

type Style = NonNullable<Node["style"]>;

const INK = "#1e2429";
const RED = "#b23b27";
const BLOCK = { height: 448, width: 700 };
const GAP = 16;

/** SPEC 4: `[up to this many characters, size]`, the start value before measuring. */
const WORD_START = [[7, 220], [9, 188], [12, 140], [15, 118], [20, 92], [28, 80], [Infinity, 70]] as const; // prettier-ignore
const MEANING_START = [[17, 76], [30, 62], [Infinity, 52]] as const; // prettier-ignore
const TITLE_START = [[12, 140], [20, 118], [32, 92], [48, 76], [Infinity, 64]] as const; // prettier-ignore
const WORD_STEPS = [220, 188, 160, 140, 118, 104, 92, 80, 70, 60];
const MEANING_STEPS = [76, 62, 52, 48, 44];
const TITLE_STEPS = [140, 118, 92, 76, 64, 56];

const stepsFrom = (
  steps: number[],
  start: readonly (readonly [number, number])[],
  length: number,
) => {
  const size = start.find(([max]) => length <= max)![1];
  return steps.filter((s) => s <= size);
};

const bytes = (dataUrl: string) => Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
const BEAR = [{ data: bytes(bear), src: "bear" }];

let ready: Promise<Renderer> | undefined;
/**
 * One renderer per process, with both fonts; a failed start is retried on the next call. Imported here, not at the
 * top: a native addon that does not load must fail the render (503, reported), not the route module (404, silent).
 */
const getRenderer = () =>
  (ready ??= (async () => {
    const { Renderer: TakumiRenderer } = await import("@takumi-rs/core");
    const renderer = new TakumiRenderer();
    await renderer.registerFont({ data: bytes(berlin), name: "Berlin", weight: 400 });
    await renderer.registerFont({ data: bytes(berlinBold), name: "Berlin", weight: 700 });
    return renderer;
  })().catch((error: unknown) => {
    ready = undefined;
    throw error;
  }));

const text = (value: string, style: Style): Node => ({ style, text: value, type: "text" });
const container = (children: Node[], style: Style): Node => ({
  children,
  style,
  type: "container",
});

/** A text block; `clamp` is the last resort: it breaks inside words and cuts after its lines. */
type Block = { lineHeight: number; lines: number; maxWidth: number; node: Node; size: number };
const block = (
  children: Node[],
  spec: Omit<Block, "node"> & { clamp?: boolean; color: string; fontWeight?: number },
): Block => {
  const { clamp, color, fontWeight = 700, lineHeight, lines, maxWidth, size } = spec;
  return {
    lineHeight,
    lines,
    maxWidth,
    node: container(children, {
      color,
      display: "block",
      flexShrink: 0,
      fontSize: size,
      fontWeight,
      lineHeight,
      maxWidth,
      textWrap: "balance",
      ...(clamp && { lineClamp: lines, overflowWrap: "break-word" }),
    }),
    size,
  };
};

const wordBlock = (word: string, size: number, article?: string, clamp?: boolean) =>
  block(
    [
      // The no-break space keeps the article on the line of the first word.
      ...(article
        ? [text(`${article}\u00a0`, { color: RED, fontSize: Math.max(44, size * 0.42) })]
        : []),
      text(word, {}),
    ],
    { clamp, color: INK, lineHeight: 1.04, lines: 3, maxWidth: BLOCK.width, size },
  );
const titleBlock = (title: string, size: number, clamp?: boolean) =>
  block([text(title, {})], {
    clamp,
    color: INK,
    lineHeight: 1.04,
    lines: 4,
    maxWidth: BLOCK.width,
    size,
  });
const redBlock = (value: string, size: number, clamp?: boolean) =>
  block([text(value, {})], { clamp, color: RED, lineHeight: 1.12, lines: 4, maxWidth: 590, size });
/** In „…“, so quotes inside become ‚…‘. */
const quoted = (value: string) =>
  `„${value
    .replaceAll(/"([^"]*)"/g, "‚$1‘")
    .replaceAll("„", "‚")
    .replaceAll(/[“”]/g, "‘")}“`;
const exampleBlock = (example: string) =>
  block([text(quoted(example), {})], {
    color: INK,
    fontWeight: 400,
    lineHeight: 1.15,
    lines: 2,
    maxWidth: 520,
    size: 44,
  });

const column = (blocks: Block[], style: Style): Node =>
  container(
    blocks.map((b) => b.node),
    { alignItems: "flex-start", display: "flex", flexDirection: "column", gap: GAP, ...style },
  );

/** Whether every block keeps its width and line limit and all of them fit the text column. */
const fits = async (blocks: Block[]): Promise<boolean> => {
  const renderer = await getRenderer();
  const { children, height } = await renderer.measure(
    column(blocks, { fontFamily: "Berlin", width: BLOCK.width }),
  );
  return (
    height <= BLOCK.height &&
    children.every((child, i) => {
      const { lineHeight, lines, maxWidth, size } = blocks[i]!;
      return (
        Math.round(child.height / (size * lineHeight)) <= lines &&
        child.runs.every((run) => run.x + run.width <= maxWidth + 1)
      );
    })
  );
};

const firstFit = async <T>(items: T[], toBlocks: (item: T) => Block[]) => {
  // One after the other: the next, smaller step only matters when this one does not fit.
  // oxlint-disable-next-line no-await-in-loop
  for (const item of items) if (await fits(toBlocks(item))) return item;
  return undefined;
};

const render = async (blocks: Block[]): Promise<Buffer<ArrayBuffer>> =>
  (await getRenderer()).render(
    container(
      [
        {
          height: 827,
          src: "bear",
          style: { height: 827, left: 600, position: "absolute", top: 72, width: 1440 },
          type: "image",
          width: 1440,
        },
        column(blocks, {
          height: BLOCK.height,
          justifyContent: "center",
          left: 60,
          position: "absolute",
          top: 36,
          width: BLOCK.width,
        }),
        text("berliner-schnauze.wtf", {
          color: INK,
          fontSize: 44,
          fontWeight: 700,
          left: 60,
          lineHeight: 1,
          position: "absolute",
          top: 526,
        }),
      ],
      {
        backgroundColor: "#fad0b0",
        display: "flex",
        fontFamily: "Berlin",
        height: "100%",
        overflow: "hidden",
        position: "relative",
        width: "100%",
      },
    ),
    { height: 630, images: BEAR, width: 1200 },
  );

export type WordCard = {
  article?: string | null;
  example?: string;
  meanings: string[];
  word: string;
};

/** What the card of a word shows and how large (SPEC 4 and 5); exported for the tests. */
export const layoutWord = async (card: WordCard) => {
  const word = card.word.trim();
  const example = card.example?.trim();
  const meanings = card.meanings.map((m) => m.trim()).filter(Boolean);
  const quote = example ? [exampleBlock(example)] : [];

  // The word leaves room for its first meaning, if need be cut: a short word on two lines would push out the rest.
  const shortest = meanings.length ? [redBlock(meanings[0]!, MEANING_STEPS.at(-1)!, true)] : [];
  const sizeWith = (a?: string) =>
    firstFit(stepsFrom(WORD_STEPS, WORD_START, word.length), (s) => [
      wordBlock(word, s, a),
      ...shortest,
    ]);
  let article = card.article?.trim() || undefined;
  let wordSize = await sizeWith(article);
  if (!wordSize && article) {
    article = undefined;
    wordSize = await sizeWith();
  }
  const size = wordSize ?? WORD_STEPS.at(-1)!;
  // Not even the smallest size fits: break inside the word.
  const head = wordBlock(word, size, article, !wordSize);

  if (!meanings.length) {
    const withExample = quote.length > 0 && (await fits([head, ...quote]));
    return { blocks: [head, ...(withExample ? quote : [])] };
  }

  const meaningSizes = (value: string) =>
    stepsFrom(MEANING_STEPS, MEANING_START, value.length).filter((s) => s <= size * 0.9);

  const all = meanings.join(", ");
  if (quote.length) {
    const blocksAt = (s: number) => [head, redBlock(all, s), ...quote];
    // The example goes before the meaning shrinks below 48 px.
    const found = await firstFit(
      meaningSizes(all).filter((s) => s >= 48),
      blocksAt,
    );
    if (found) return { blocks: blocksAt(found) };
  }
  for (let count = meanings.length; count > 0; count--) {
    const value = meanings.slice(0, count).join(", ");
    const blocksAt = (s: number) => [head, redBlock(value, s)];
    // oxlint-disable-next-line no-await-in-loop
    const found = await firstFit(meaningSizes(value), blocksAt);
    if (found) return { blocks: blocksAt(found) };
  }
  // One meaning that is too long: cut after four lines.
  return { blocks: [head, ...shortest] };
};

/** Title and the line below it (SPEC 6 and 7); exported for the tests. */
export const layoutTitle = async (title: string, below: string) => {
  const blocksAt = (size: number, clamp?: boolean) => [
    titleBlock(title, size, clamp),
    redBlock(below, size <= 64 ? 52 : 62),
  ];
  const size = await firstFit(stepsFrom(TITLE_STEPS, TITLE_START, title.length), (s) =>
    blocksAt(s),
  );
  return size ? blocksAt(size) : blocksAt(TITLE_STEPS.at(-1)!, true);
};

/** A day, not immutable: the url stays the same when the text changes. */
export const pngResponse = (image: Uint8Array<ArrayBuffer>): Response =>
  new Response(image, {
    headers: { "Cache-Control": "public, max-age=86400", "Content-Type": "image/png" },
  });

export const renderWordCard = async (card: WordCard) => render((await layoutWord(card)).blocks);
export const renderTitleCard = async (title: string, below: string) =>
  render(await layoutTitle(title, below));
