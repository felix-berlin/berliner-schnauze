import { reportError } from "@utils/reportError";
import { expect, it, vi } from "vitest";

vi.mock("@sentry/astro", () => {
  throw new Error("sdk chunk missing");
});

it("logs when the Sentry SDK cannot be loaded", async () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => {});
  reportError(new Error("boom"));
  await vi.waitFor(() =>
    expect(spy).toHaveBeenCalledWith("[reportError] Sentry unavailable:", expect.any(Error)),
  );
  spy.mockRestore();
});
