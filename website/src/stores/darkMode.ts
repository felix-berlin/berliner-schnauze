import { persistentAtom } from "@nanostores/persistent";
import { trackEvent } from "@utils/analytics";
import { THEME_COLORS } from "@utils/themeColors";

export type DarkMode = boolean | null;

export const $isDarkMode = persistentAtom<DarkMode>("darkMode", null, {
  decode(value) {
    if (value == null || value === "null") return null;
    try {
      return JSON.parse(value) as boolean;
    } catch (err) {
      console.warn("[darkMode] Failed to parse persisted darkMode value:", value, err);
      return null;
    }
  },
  encode(value) {
    return JSON.stringify(value);
  },
});

/** Resolves `null` (follow system) to the current OS preference. */
const resolveDarkMode = (value: DarkMode): boolean =>
  value ?? window.matchMedia("(prefers-color-scheme: dark)").matches;

export const setDarkMode = (value: DarkMode): void => {
  $isDarkMode.set(value);

  if (typeof document === "undefined") return;

  const resolved = resolveDarkMode(value);

  document.documentElement.classList.toggle("dark", resolved);
  document.documentElement.style.colorScheme = resolved ? "dark" : "light";
  document
    .querySelector("meta[name=theme-color]:not([media])")
    ?.setAttribute("content", resolved ? THEME_COLORS.dark : THEME_COLORS.light);
};

/** The visitor picked a mode; `source` says where, for Matomo. */
export const chooseDarkMode = (value: DarkMode, source: string): void => {
  setDarkMode(value);
  trackEvent("Color Mode", value === null ? "System" : value ? "Dark Mode" : "Light Mode", source);
};
