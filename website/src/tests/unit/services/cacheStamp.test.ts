import { createStampPoller, readStamp } from "@services/cacheStamp.ts";
import { describe, expect, it, vi } from "vitest";

const findGlobal = vi.hoisted(() => vi.fn());
vi.mock("@services/payload.ts", () => ({ getPayloadClient: async () => ({ findGlobal }) }));

type Overrides = Partial<Parameters<typeof createStampPoller>[0]>;

const setup = (reads: (string | null | Error)[], overrides: Overrides = {}) => {
  let time = 0;
  const read = vi.fn(async () => {
    const next = reads.shift();
    if (next instanceof Error) throw next;
    return next ?? null;
  });
  const onChange = vi.fn();
  const warn = vi.fn();
  const poll = createStampPoller({ now: () => time, onChange, read, warn, ...overrides });
  const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
  return {
    onChange,
    poll,
    read,
    settle,
    tick: (ms: number) => void (time += ms),
    warn,
  };
};

describe("createStampPoller", () => {
  it("remembers the first read and does not call onChange", async () => {
    const t = setup(["a"]);
    await t.poll();
    expect(t.read).toHaveBeenCalledTimes(1);
    expect(t.onChange).not.toHaveBeenCalled();
  });

  it("calls onChange once for a changed value and not for the same value", async () => {
    const t = setup(["a", "b", "b"]);
    await t.poll();
    t.tick(2000);
    await t.poll();
    t.tick(2000);
    await t.poll();
    expect(t.onChange).toHaveBeenCalledTimes(1);
  });

  it("starts no second read within the interval", async () => {
    const t = setup(["a", "a", "a"]);
    await t.poll();
    t.tick(1999);
    await t.poll();
    await t.poll();
    expect(t.read).toHaveBeenCalledTimes(1);
  });

  it("starts no second read while one is pending", async () => {
    let finish!: (value: string) => void;
    const read = vi.fn(() => new Promise<string>((resolve) => (finish = resolve)));
    const t = setup([], { read });
    void t.poll();
    t.tick(5000);
    void t.poll();
    expect(read).toHaveBeenCalledTimes(1);
    finish("a");
  });

  it("treats a stamp that appears after null as a change, and null after null as none", async () => {
    const t = setup([null, null, "2026-11-27T10:00:00.000Z"]);
    await t.poll();
    t.tick(2000);
    await t.poll();
    expect(t.onChange).not.toHaveBeenCalled();
    t.tick(2000);
    await t.poll();
    expect(t.onChange).toHaveBeenCalledTimes(1);
  });

  it("does not throw or clear when a read fails, and retries after the interval", async () => {
    const t = setup(["a", new Error("db down"), "a"]);
    await t.poll();
    t.tick(2000);
    expect(() => t.poll()).not.toThrow();
    await t.settle();
    expect(t.onChange).not.toHaveBeenCalled();
    t.tick(1999);
    await t.poll();
    expect(t.read).toHaveBeenCalledTimes(2); // the failed read also waited the interval
    t.tick(1);
    await t.poll();
    expect(t.read).toHaveBeenCalledTimes(3);
  });

  it("warns at most once per minute about a failing read", async () => {
    const t = setup([new Error("a"), new Error("b"), new Error("c")]);
    for (let i = 0; i < 2; i++) {
      await t.poll();
      t.tick(2000);
    }
    expect(t.warn).toHaveBeenCalledTimes(1);
    t.tick(60_000);
    await t.poll();
    expect(t.warn).toHaveBeenCalledTimes(2);
  });

  it("survives an onChange that rejects", async () => {
    const t = setup(["a", "b"], {
      onChange: () => Promise.reject(new Error("invalidate failed")),
    });
    await t.poll();
    t.tick(2000);
    expect(() => t.poll()).not.toThrow();
    await t.settle();
    expect(t.warn).toHaveBeenCalledTimes(1);
  });

  it("returns a promise that resolves after onChange has finished, so a request can wait for it", async () => {
    const order: string[] = [];
    const t = setup(["a", "b"], {
      onChange: async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        order.push("cleared");
      },
    });
    await t.poll();
    t.tick(2000);
    await t.poll();
    order.push("served");
    expect(order).toEqual(["cleared", "served"]);
  });

  it("returns undefined (nothing to wait for) when throttled or when a read is pending", async () => {
    let finish!: (value: string) => void;
    const read = vi.fn(() => new Promise<string>((resolve) => (finish = resolve)));
    const poll = createStampPoller({ now: () => 0, onChange: vi.fn(), read });
    void poll(); // starts the read, which stays pending
    expect(poll()).toBeUndefined();
    finish("a");
  });

  describe("a check that hangs or keeps failing", () => {
    it("gives up on a read that never settles, warns, and checks again later", async () => {
      vi.useFakeTimers();
      let time = 0;
      const read = vi.fn(() => new Promise<string>(() => {}));
      const warn = vi.fn();
      const poll = createStampPoller({ now: () => time, onChange: vi.fn(), read, warn });
      const first = poll();
      await vi.advanceTimersByTimeAsync(10_000);
      await first;
      expect(warn).toHaveBeenCalledOnce();
      expect(warn.mock.calls[0]![0]).toContain("read failed");
      expect(warn.mock.calls[0]![0]).toContain("timed out");
      time += 2000;
      void poll();
      expect(read).toHaveBeenCalledTimes(2);
      vi.useRealTimers();
    });

    it("names the step that failed", async () => {
      const t = setup(["a", "b"], {
        onChange: () => Promise.reject(new Error("invalidate broke")),
      });
      await t.poll();
      t.tick(2000);
      await t.poll();
      expect(t.warn.mock.calls[0]![0]).toContain("clear failed");
      expect(t.warn.mock.calls[0]![0]).toContain("invalidate broke");
    });

    it("escalates to error once five checks in a row failed, and resets after a success", async () => {
      const error = vi.fn();
      const reads: (string | Error)[] = Array.from({ length: 5 }, () => new Error("db down"));
      reads.push("a", ...Array.from({ length: 5 }, () => new Error("db down again")));
      const t = setup(reads, { error });
      for (let i = 0; i < 5; i++) {
        await t.poll();
        t.tick(2000);
      }
      expect(t.warn).toHaveBeenCalledOnce();
      expect(error).toHaveBeenCalledOnce();
      await t.poll(); // a success clears the count
      t.tick(2000);
      for (let i = 0; i < 5; i++) {
        await t.poll();
        t.tick(2000);
      }
      expect(error).toHaveBeenCalledTimes(2);
    });
  });
});

describe("readStamp", () => {
  it("reads only changedAt of the cache-stamp global", async () => {
    findGlobal.mockResolvedValueOnce({ changedAt: "2026-11-27T12:00:00.000Z" });
    expect(await readStamp()).toBe("2026-11-27T12:00:00.000Z");
    expect(findGlobal).toHaveBeenCalledWith({
      depth: 0,
      select: { changedAt: true },
      slug: "cache-stamp",
    });
  });

  it("is null before anything was stamped", async () => {
    findGlobal.mockResolvedValueOnce({});
    expect(await readStamp()).toBeNull();
  });
});

describe("failure reports", () => {
  it("reports a rejection that is not an Error by its text", async () => {
    const warn = vi.fn();
    const poll = createStampPoller({
      onChange: vi.fn(),
      read: () => Promise.reject("plain text"),
      warn,
    });
    await poll();
    expect(warn.mock.calls[0]![0]).toContain("plain text");
  });

  it("falls back to the message when an Error has no stack", async () => {
    const warn = vi.fn();
    const error = Object.assign(new Error("no stack"), { stack: undefined });
    const poll = createStampPoller({ onChange: vi.fn(), read: () => Promise.reject(error), warn });
    await poll();
    expect(warn.mock.calls[0]![0]).toContain("no stack");
  });
});
