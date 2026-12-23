import { outagePage, RETRY_SECONDS } from "@lib/outagePage.ts";
import { fetchRedirects, normalizePath } from "@services/payload/redirects.ts";
import { setPageCache } from "@utils/cacheHeaders.ts";
import { clientIp, rateLimited, rateLimitRule } from "@utils/rateLimit.ts";
import { reportError } from "@utils/reportError.ts";
import { defineMiddleware } from "astro:middleware";

/** A 404 whose path has a redirect in the CMS (a renamed slug, ...) answers with that redirect instead. */
const redirectFor404 = async (pathname: string): Promise<Response | undefined> => {
  try {
    const redirect = (await fetchRedirects()).get(normalizePath(pathname));
    if (!redirect || normalizePath(redirect.location) === normalizePath(pathname)) return undefined;
    return new Response(null, {
      headers: { Location: redirect.location },
      status: redirect.status,
    });
  } catch (error) {
    // The 404 stays a 404: a failed lookup must not turn a missing page into an error page.
    console.error("[redirects] lookup failed:", error);
    return undefined;
  }
};

/** A visitor opening a page gets the designed outage page; APIs, assets, crawler probes and fetch() get one line. */
const unavailable = async (request: Request, pathname: string): Promise<Response> => {
  const headers = { "Retry-After": String(RETRY_SECONDS) };
  const wantsPage =
    (request.method === "GET" || request.method === "HEAD") &&
    !pathname.startsWith("/api/") &&
    (request.headers.get("Accept") ?? "").includes("text/html");
  if (wantsPage) {
    try {
      return new Response(await outagePage(), {
        headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
        status: 503,
      });
    } catch (error) {
      reportError(error, "[render] outage page failed");
    }
  }
  return new Response("Service vorübergehend nicht verfügbar", {
    headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" },
    status: 503,
  });
};

const movedPermanently = (location: string) =>
  setPageCache(new Response(null, { headers: { Location: location }, status: 301 }));

/**
 * Every on-demand response gets its cache policy here, from its final status (a route may set its own header first).
 * A page that fails to render (the database is unreachable, ...) answers 503 so proxies and crawlers retry later.
 * A client over the limit of an expensive route (`@utils/rateLimit.ts`) gets a 429 before anything renders.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  // The old search lives at /wort now. Astro's `redirects` option does not carry the query, so it is done here.
  if (context.url.pathname === "/suche") return movedPermanently(`/wort${context.url.search}`);

  // `/wort/<slug>.html` is an old URL form that still answers 200 (Googlebot asked for 122 of them): one 301 to the
  // clean URL. Slugs never contain a dot, so no real word is caught.
  const legacyHtml = /^\/wort\/([^/.]+)\.html$/.exec(context.url.pathname);
  if (legacyHtml) return movedPermanently(`/wort/${legacyHtml[1]}`);

  // The e2e server is exempt inside `rateLimited` itself.
  const rule = rateLimitRule(context.url.pathname + context.url.search, context.request.method);
  const wait = rule
    ? rateLimited(
        clientIp(context.request.headers.get("x-forwarded-for"), context.clientAddress),
        rule,
      )
    : 0;
  if (wait)
    return setPageCache(
      new Response("Zu viele Anfragen, versuch's gleich nochmal", {
        headers: { "Content-Type": "text/plain; charset=utf-8", "Retry-After": String(wait) },
        status: 429,
      }),
    );

  let response: Response;
  try {
    response = await next();
    if (response.status === 404)
      response = (await redirectFor404(context.url.pathname)) ?? response;
  } catch (error) {
    reportError(error, "[render] failed");
    response = await unavailable(context.request, context.url.pathname);
  }
  // Astro sends pages as bare "text/html"; without a charset, tools that skip the <meta> guess the encoding.
  if (response.headers.get("Content-Type") === "text/html")
    response.headers.set("Content-Type", "text/html; charset=utf-8");
  return setPageCache(response);
});
