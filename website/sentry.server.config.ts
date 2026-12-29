import * as Sentry from "@sentry/astro";
import { SENTRY_DSN, SENTRY_ENVIRONMENT } from "astro:env/client";
import { SENTRY_TRACES_SAMPLE_RATE } from "astro:env/server";

import { version } from "./package.json";

// Same privacy baseline as the browser init (src/plugins/sentryInit.ts): no cookies, headers, bodies or user info.
Sentry.init({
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
  // Spans count against the Sentry quota. Payload loads every relation through a dataloader: one span per lookup was
  // four fifths of all of them and says nothing the query spans don't. The same goes for taking a pool connection.
  ignoreSpans: [/^pg(-pool)?\.connect$/],
  integrations: (defaults) => defaults.filter(({ name }) => name !== "Dataloader"),
  release: version,
  tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE,
});
