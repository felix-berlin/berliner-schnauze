import { findGame } from "@services/bonGame";
import { describe, expect, it, vi } from "vitest";

type Client = Parameters<typeof findGame>[0];
const clientWith = (doc?: object) =>
  ({ find: vi.fn().mockResolvedValue({ docs: doc ? [doc] : [] }) }) as unknown as Client;

describe("findGame", () => {
  it("is undefined without a match", async () => {
    expect(await findGame(clientWith(), "tok")).toBeUndefined();
  });

  it("throws on malformed cards or batches", async () => {
    await expect(findGame(clientWith({ batches: null, cards: [], id: 7 }), "tok")).rejects.toThrow(
      "bon-games 7: malformed cards or batches",
    );
  });

  it("scopes by visitor and returns the typed game", async () => {
    const client = clientWith({ batches: [], cards: [], id: 7 });
    expect(await findGame(client, "tok", "v1")).toMatchObject({ batches: [], cards: [], id: 7 });
    expect(client.find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { token: { equals: "tok" }, visitor: { equals: "v1" } },
      }),
    );
  });
});
