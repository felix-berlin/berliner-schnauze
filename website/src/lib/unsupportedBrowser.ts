import { createToastNotify } from "@stores/toastNotify.ts";
import supportedBrowsers from "@utils/supportedBrowsers.mjs";

// TODO(toast): target of "Wie geht das?" (SPEC I.2: own help page or external link). Until it is set, the action stays hidden.
const BROWSER_HELP_URL: string = "";

/**
 * Checks if the current browser is supported
 *
 * @return  {boolean}
 */
const isBrowserSupported = (): boolean => {
  return (supportedBrowsers as RegExp).test(navigator.userAgent);
};

/**
 * Checks if the browser is supported and shows a toast if not
 *
 * @return  {void}
 */
const checkBrowserSupport = (): void => {
  if (!isBrowserSupported()) {
    createToastNotify({
      actions: BROWSER_HELP_URL
        ? [
            {
              label: "Wie geht das?",
              onClick: () => window.open(BROWSER_HELP_URL, "_blank", "noopener"),
            },
          ]
        : undefined,
      id: "browser-outdated",
      oncePerSession: true,
      status: "warning",
      text: "Manche Teile der Seite funktionieren damit vielleicht nicht richtig. Aktualisiere am besten deinen Browser.",
      title: "Browser is veraltet",
    });
  }
};

checkBrowserSupport();
