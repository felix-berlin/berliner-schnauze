import * as Sentry from "@sentry/astro";
import { expect, it, vi } from "vitest";

vi.mock("@sentry/astro", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sentry/astro")>()),
  init: vi.fn(),
}));

// The names belong to the SDK: an upgrade that renames the integration would silently fill the span quota again.
it("drops the SDK's dataloader integration and keeps the others", async () => {
  await import("../../../../sentry.server.config");
  const { integrations } = vi.mocked(Sentry.init).mock.calls[0]![0]!;
  const defaults = Sentry.getDefaultIntegrations({ tracesSampleRate: 1 });
  const kept = (integrations as (d: typeof defaults) => typeof defaults)(defaults);
  const names = defaults.map(({ name }) => name);
  expect(names).toContain("Dataloader");
  expect(kept.map(({ name }) => name)).toEqual(names.filter((name) => name !== "Dataloader"));
});
