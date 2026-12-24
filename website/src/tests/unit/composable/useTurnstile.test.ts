// @vitest-environment jsdom
import { useHeldSubmit, useTurnstile } from "@composables/useTurnstile.ts";
import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { defineComponent, h } from "vue";

const reset = vi.fn();
const Widget = defineComponent({
  setup(_, { expose }) {
    expose({ reset });
    return () => null;
  },
});

const setupWith = <T>(use: () => T): T => {
  let api!: T;
  mount(
    defineComponent({
      setup() {
        api = use();
        return () => h(Widget, { ref: "turnstile" });
      },
    }),
  );
  return api;
};
const setup = (onReady?: (token: string) => void) => setupWith(() => useTurnstile(onReady));

describe("useTurnstile", () => {
  it("keeps the token, clears a failure and reports a ready token", () => {
    const onReady = vi.fn();
    const t = setup(onReady);
    t.onError();
    expect(t.failed.value).toBe(true);
    t.onToken("tok");
    expect(t.token.value).toBe("tok");
    expect(t.failed.value).toBe(false);
    expect(onReady).toHaveBeenCalledWith("tok");
  });

  it("an empty token (expired) drops the token and stays silent", () => {
    const onReady = vi.fn();
    const t = setup(onReady);
    t.onToken("tok");
    onReady.mockClear();
    t.onToken("");
    expect(t.token.value).toBe("");
    expect(onReady).not.toHaveBeenCalled();
  });

  it("spend() forgets the token and resets the widget, clear() leaves the widget alone", () => {
    const t = setup();
    t.onToken("tok");
    t.clear();
    expect(t.token.value).toBe("");
    expect(reset).not.toHaveBeenCalled();
    t.onToken("tok");
    t.spend();
    expect(t.token.value).toBe("");
    expect(reset).toHaveBeenCalledOnce();
  });
});

describe("useHeldSubmit", () => {
  const held = () => {
    const send = vi.fn();
    return { send, t: setupWith(() => useHeldSubmit(send)) };
  };

  it("sends a held click once, when the token arrives", () => {
    const { send, t } = held();
    t.hold();
    expect(t.waiting.value).toContain("läuft noch");
    t.onToken("tok");
    expect(send).toHaveBeenCalledOnce();
    expect(t.waiting.value).toBe("");
    t.onToken("tok2");
    expect(send).toHaveBeenCalledOnce();
  });

  it("does not hold the click while the check cannot run", () => {
    const { send, t } = held();
    t.onError();
    t.hold();
    expect(t.waiting.value).toContain("lädt nicht");
    t.onToken("tok");
    expect(send).not.toHaveBeenCalled();
  });

  it("drop() forgets the click, the token and the text", () => {
    const { send, t } = held();
    t.onToken("tok");
    t.hold();
    t.drop();
    expect(t.token.value).toBe("");
    expect(t.waiting.value).toBe("");
    t.onToken("next");
    expect(send).not.toHaveBeenCalled();
  });
});
