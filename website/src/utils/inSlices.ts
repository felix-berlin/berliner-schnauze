const BATCH = 25;
/** Longest stretch of work before other work gets a turn; well under the 50 ms of a long task. */
const SLICE_MS = 12;

/** `scheduler.yield` continues ahead of other queued tasks; without it (Safari, Node) a timer does. */
const yieldToMain = (): Promise<void> => {
  const { scheduler } = globalThis as { scheduler?: { yield?: () => Promise<void> } };
  return scheduler?.yield?.() ?? new Promise((resolve) => setTimeout(resolve));
};

/** Runs `work` over all items in small batches and leaves gaps, so a long loop blocks neither a phone nor the server. */
export async function inSlices<T>(items: T[], work: (batch: T[]) => unknown): Promise<void> {
  let sliceStart = performance.now();
  for (let i = 0; i < items.length; i += BATCH) {
    // oxlint-disable-next-line no-await-in-loop -- one batch after the other is the point
    await work(items.slice(i, i + BATCH));
    if (performance.now() - sliceStart < SLICE_MS) continue;
    // oxlint-disable-next-line no-await-in-loop -- the gap itself
    await yieldToMain();
    sliceStart = performance.now();
  }
}
