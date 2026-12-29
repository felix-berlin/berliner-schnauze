import * as Sentry from "@sentry/astro";
import { SENTRY_DSN, SENTRY_ENVIRONMENT } from "astro:env/client";

import { version } from "../../package.json";

// Errors only: tracing is left out of the browser build (__SENTRY_TRACING__ in astro.config.mjs). The SDK
// loads after the page is interactive, so tracing missed most of what it should measure; the server traces (sentry.server.config.ts).
Sentry.init({
  // v10's unset sendDefaultPii was restrictive; keep that baseline under v11's dataCollection
  dataCollection: {
    cookies: false,
    databaseQueryData: false,
    genAI: { inputs: false, outputs: false },
    httpBodies: [],
    httpHeaders: false,
    urlQueryParams: false, // query strings carry the preview token (/api/preview?token=) and checkout_id
    userInfo: false,
  },

  dsn: SENTRY_DSN,

  environment: SENTRY_ENVIRONMENT,

  release: version,
});
