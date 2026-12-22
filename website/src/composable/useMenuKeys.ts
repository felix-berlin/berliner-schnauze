import { nextTick, type Ref } from "vue";

/** Items of an APG menu: the elements with role menuitem below `menu`. */
const menuItems = (menu: ParentNode | null | undefined): HTMLElement[] => [
  ...(menu?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
];

/**
 * Keydown handler of a role="menu" element: ArrowUp/Down (wrapping), Home, End move the focus; Tab closes the
 * menu through `close` and is not prevented, so the browser carries on to the next control. Esc, light dismiss
 * and the focus return belong to the popover itself.
 */
export const onMenuKeydown = (event: KeyboardEvent, menu: ParentNode | null, close: () => void) => {
  if (event.key === "Tab") return close();
  const list = menuItems(menu);
  const at = list.indexOf(document.activeElement as HTMLElement);
  const target = {
    ArrowDown: (at + 1) % list.length,
    ArrowUp: (at - 1 + list.length) % list.length,
    End: list.length - 1,
    Home: 0,
  }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  list[target]?.focus();
};

/**
 * Opening half of an APG menu button in a DropdownPopover: Enter, Space and ArrowDown enter the menu at the first
 * item, ArrowUp at the last; a pointer click leaves the focus on the button. The popover opens itself on a click
 * (popovertarget), after `onTriggerClick`.
 */
export const useMenuOpen = (
  menu: Readonly<Ref<HTMLElement | null>>,
  open: () => void,
): {
  focusOnOpen: (isOpen: boolean) => Promise<void>;
  onTriggerClick: (event: MouseEvent) => void;
  onTriggerKey: (event: KeyboardEvent) => void;
} => {
  let enterAt: "first" | "last" | null = null;
  return {
    /** For the popover's toggle event: only then do the items exist to take the focus. */
    focusOnOpen: async (isOpen) => {
      const at = enterAt;
      enterAt = null;
      if (!isOpen || !at) return;
      await nextTick();
      const list = menuItems(menu.value);
      (at === "first" ? list[0] : list.at(-1))?.focus();
    },
    // Enter and Space click with detail 0.
    onTriggerClick: (event) => {
      if (event.detail === 0) enterAt = "first";
    },
    onTriggerKey: (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      enterAt = event.key === "ArrowDown" ? "first" : "last";
      open();
    },
  };
};
