import type { APIContext } from "astro";

type Options = {
  /** A string is sent as it is, anything else as JSON. */
  body?: unknown;
  cookies?: Record<string, string>;
  headers?: Record<string, string>;
  ip?: string;
  method?: string;
  params?: Record<string, string>;
  path: string;
  set?: unknown;
};

/** The parts of an `APIContext` that the API routes read. */
export const apiContext = ({
  body,
  cookies = {},
  headers,
  ip = "1.2.3.4",
  method = "POST",
  params,
  path,
  set,
}: Options): APIContext => {
  const url = new URL(path, "https://berliner-schnauze.wtf");
  return {
    clientAddress: ip,
    cookies: {
      get: (name: string) => (cookies[name] ? { value: cookies[name] } : undefined),
      set,
    },
    params,
    request: new Request(url, {
      body: body === undefined || typeof body === "string" ? body : JSON.stringify(body),
      headers,
      method,
    }),
    url,
  } as unknown as APIContext;
};

/** What Payload throws when a unique index rejects a row; `path` names the columns. */
export const uniqueViolation = (path: string) =>
  Object.assign(new Error("The following field is invalid"), {
    data: { errors: [{ message: "Value must be unique", path }] },
    name: "ValidationError",
    status: 400,
  });
