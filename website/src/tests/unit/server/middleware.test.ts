import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchRedirects } = vi.hoisted(() => ({ fetchRedirects: vi.fn() }));
vi.mock("@services/payload/redirects.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@services/payload/redirects.ts")>()),
  fetchRedirects,
}));

import { onRequest } from "../../../middleware/index.ts";

const run = (next: () => Promise<Response>, path = "/", init: RequestInit = {}) => {
  const url = new URL(path, "https://berliner-schnauze.wtf");
  return (onRequest as (ctx: unknown, next: () => Promise<Response>) => Promise<Response>)(
    { clientAddress: "10.0.0.1", request: new Request(url, init), url },
    next,
  );
};
const notFound = async () => new Response("weg", { status: 404 });

beforeEach(() => {
  fetchRedirects
    .mockReset()
    .mockResolvedValue(new Map([["/wort/alt", { location: "/wort/neu", status: 301 }]]));
});

describe("middleware", () => {
  it("301-redirects the old /suche to /wort and keeps the query", async () => {
    const next = vi.fn();
    const res = await run(next, "/suche?q=aal&pos=verb");
    expect(res.status).toBe(301);
    expect(res.headers.get("Location")).toBe("/wort?q=aal&pos=verb");
    expect(next).not.toHaveBeenCalled();
  });

  it("301-redirects the old /wort/<slug>.html form to the clean URL", async () => {
    const next = vi.fn();
    const res = await run(next, "/wort/verfatzen.html");
    expect(res.status).toBe(301);
    expect(res.headers.get("Location")).toBe("/wort/verfatzen");
    expect(next).not.toHaveBeenCalled();
  });

  it("drops the query on the legacy .html redirect", async () => {
    const res = await run(vi.fn(), "/wort/verfatzen.html?utm_source=x");
    expect(res.headers.get("Location")).toBe("/wort/verfatzen");
  });

  it("leaves other .html paths alone", async () => {
    for (const path of ["/wort/a/b.html", "/wort/foo.bar.html", "/wort/.html"]) {
      const res = await run(async () => new Response("ok"), path);
      expect(await res.text()).toBe("ok");
    }
  });

  it("passes a successful response through without looking up redirects", async () => {
    const res = await run(async () => new Response("ok"), "/wort/alt");
    expect(await res.text()).toBe("ok");
    expect(fetchRedirects).not.toHaveBeenCalled();
  });

  it("answers a 404 that has a redirect with it, trailing slash ignored", async () => {
    const res = await run(notFound, "/wort/alt/");
    expect(res.status).toBe(301);
    expect(res.headers.get("Location")).toBe("/wort/neu");
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=30");
  });

  it("keeps the 404 instead of redirecting a path to itself (no loop)", async () => {
    fetchRedirects.mockResolvedValue(
      new Map([["/wort/kreis", { location: "/wort/kreis/", status: 301 }]]),
    );
    const res = await run(notFound, "/wort/kreis");
    expect(res.status).toBe(404);
  });

  it("keeps a 404 without a redirect, never cached", async () => {
    const res = await run(notFound, "/wort/unbekannt");
    expect(res.status).toBe(404);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("adds a charset to a bare text/html response and leaves other types alone", async () => {
    const html = await run(
      async () => new Response("x", { headers: { "Content-Type": "text/html" } }),
    );
    expect(html.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
    const json = await run(async () => Response.json({}));
    expect(json.headers.get("Content-Type")).toBe("application/json");
  });

  it("gives every response the page cache policy, unless the route set its own", async () => {
    expect((await run(async () => new Response("ok"))).headers.get("Cache-Control")).toContain(
      "s-maxage=300",
    );
    const own = await run(
      async () => new Response("ok", { headers: { "Cache-Control": "private, no-store" } }),
    );
    expect(own.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("keeps the 404 when the redirect lookup fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    fetchRedirects.mockRejectedValue(new Error("db down"));
    const res = await run(notFound, "/wort/alt");
    expect(res.status).toBe(404);
    error.mockRestore();
  });

  it("answers 503 without caching when rendering throws (e.g. the database is down)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await run(async () => {
      throw new Error("db down");
    });
    expect(res.status).toBe(503);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(res.headers.get("Retry-After")).toBe("30");
    error.mockRestore();
  });

  it("shows the outage page only to a page view, everything else gets one line", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const down = async () => {
      throw new Error("db down");
    };
    const headers = { accept: "text/html,*/*" };
    const html = await run(down, "/datenschutz?<script>", { headers });
    expect(html.status).toBe(503);
    expect(html.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
    expect(html.headers.get("Retry-After")).toBe("30");
    expect(html.headers.get("Cache-Control")).toBe("no-store");
    const body = await html.text();
    expect(body).toContain("Hier klemmt wat.");
    expect(body).toContain('<meta name="robots" content="noindex">');
    expect(body).toContain('<meta http-equiv="refresh" content="30">');
    expect(body).toContain('data-kalle-sheet="scare"');
    expect(body).not.toContain("<link");
    expect(body).not.toContain("datenschutz");
    const head = await run(down, "/datenschutz", { headers, method: "HEAD" });
    expect(head.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
    for (const [path, init] of [
      ["/api/search/index.json", { headers }],
      ["/datenschutz", { headers: { accept: "*/*" } }],
      ["/datenschutz", { headers, method: "POST" }],
    ] as const) {
      const res = await run(down, path, init);
      expect(res.status).toBe(503);
      expect(res.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    }
    error.mockRestore();
  }, 30_000);

  it("falls back to the text line when the outage page cannot be built", async () => {
    vi.resetModules();
    vi.doMock("@lib/outagePage", () => ({
      RETRY_SECONDS: 30,
      outagePage: () => Promise.reject(new Error("no asset")),
    }));
    const { onRequest: fresh } = await import("../../../middleware/index.ts");
    const url = new URL("https://berliner-schnauze.wtf/datenschutz");
    const request = new Request(url, { headers: { Accept: "text/html" } });
    const res = await (fresh as (ctx: unknown, next: () => Promise<Response>) => Promise<Response>)(
      { clientAddress: "10.0.0.2", request, url },
      async () => {
        throw new Error("db");
      },
    );
    expect(res.status).toBe(503);
    expect(res.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    vi.doUnmock("@lib/outagePage");
    vi.resetModules();
  });

  it("answers 429 once a client is over the limit of an expensive route, before rendering", async () => {
    const page = vi.fn(async () => new Response("png"));
    const headers = { "x-forwarded-for": "6.6.6.6, 203.0.113.9" };
    for (let i = 0; i < 60; i++)
      expect((await run(page, "/og/a.png", { headers })).status).toBe(200);
    const res = await run(page, "/og/a.png", { headers });
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(page).toHaveBeenCalledTimes(60);
    // Keyed on the entry the proxy appended, not the client-supplied first one.
    const other = { "x-forwarded-for": "6.6.6.6, 203.0.113.10" };
    expect((await run(page, "/og/a.png", { headers: other })).status).toBe(200);
  });

  it("limits /wort with a query, but not the plain list", async () => {
    const page = vi.fn(async () => new Response("ok"));
    const headers = { "x-forwarded-for": "203.0.113.11" };
    for (let i = 0; i < 120; i++) await run(page, "/wort?q=kiez", { headers });
    expect(page).toHaveBeenCalledTimes(120);
    expect((await run(page, "/wort?q=kiez", { headers })).status).toBe(429);
    expect((await run(page, "/wort", { headers })).status).toBe(200);
  });
});
