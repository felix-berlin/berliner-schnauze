import { nextTick } from "vue";

/**
 * Runs `remove` for one row of a list, then focuses the delete button that moved up into its place, else `fallback`.
 * The caller names its button: Safari does not focus a clicked one, so `document.activeElement` is no help.
 */
export const focusAfterRemoval = async (
  buttons: () => HTMLElement[],
  isOwn: (button: HTMLElement) => boolean,
  remove: () => Promise<boolean>,
  fallback: () => HTMLElement | null | undefined,
): Promise<void> => {
  const index = buttons().findIndex(isOwn);
  if (!(await remove())) return;
  await nextTick();
  (buttons()[index] ?? fallback())?.focus();
};
