// oxlint-disable-next-line typescript/triple-slash-reference
/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />
/// <reference types="../.astro/astro-env.d.ts" />

interface TurnstileInstance {
  render(
    selector: string,
    options: {
      callback?: (response: string) => void;
      "error-callback"?: (code: string) => void;
      "expired-callback"?: () => void;
      sitekey: string;
      appearance?: "always" | "interaction-only";
      theme?: "auto" | "dark" | "light";
    },
  ): string | undefined;
  /** Resets a widget (the last rendered one without id) so it issues a new token. */
  reset(widgetId?: string): void;
}

declare global {
  interface Window {
    _paq: Array<(boolean | null | number | object | string | undefined)[]>;
    onloadTurnstileCallback: (() => void) | undefined;
    turnstile: TurnstileInstance | null | undefined;
  }
  const turnstile: TurnstileInstance;
}

export {};
