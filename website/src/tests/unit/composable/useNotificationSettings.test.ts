import type { PushState } from "@stores/pushSubscription.ts";

import AppSettings from "@components/AppSettings.vue";
import AppSettingsNotifications from "@components/AppSettingsNotifications.vue";
import { $notificationHour, $notificationKinds } from "@composables/useNotificationSettings.ts";
import { $notificationPermission } from "@stores/notificationPermission.ts";
import { createToastNotify } from "@stores/toastNotify.ts";
import { flushPromises, mount } from "@vue/test-utils";
import { atom } from "nanostores";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.hoisted(() => ({
  isPushSupported: vi.fn(),
  loadPushState: vi.fn(),
  subscribePush: vi.fn(),
  unsubscribePush: vi.fn(),
}));
const $push = atom<PushState>("unsubscribed");
vi.mock("@stores/pushSubscription.ts", () => ({
  ...push,
  get $pushState() {
    return $push;
  },
}));
vi.mock("@stores/toastNotify.ts", () => ({ createToastNotify: vi.fn() }));
vi.mock("@utils/analytics", () => ({ trackEvent: vi.fn() }));

let answer: NotificationPermission;
const navigatorIs = (userAgent: string, maxTouchPoints: number) => {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent);
  Object.defineProperty(navigator, "maxTouchPoints", { configurable: true, value: maxTouchPoints });
};
const render = async (kinds: ("contributions" | "magazine" | "word")[] = ["word", "magazine"]) => {
  const wrapper = mount(AppSettingsNotifications, { props: { kinds } });
  await flushPromises();
  return wrapper;
};
type Wrapper = Awaited<ReturnType<typeof render>>;
const box = (w: Wrapper, kind: string) => w.get<HTMLInputElement>(`#push-${kind}`);
const flip = async (w: Wrapper, kind: string, on: boolean) => {
  await box(w, kind).setValue(on);
  await flushPromises();
};

beforeEach(() => {
  vi.clearAllMocks();
  $push.set("unsubscribed");
  $notificationKinds.set([]);
  $notificationHour.set(8);
  $notificationPermission.set("default");
  answer = "granted";
  const notification = {
    permission: "default" as NotificationPermission,
    requestPermission: async () => (notification.permission = answer),
  };
  vi.stubGlobal("Notification", notification);
  push.isPushSupported.mockReturnValue(true);
  push.subscribePush.mockImplementation(async () => $push.set("subscribed"));
  push.unsubscribePush.mockImplementation(async () => $push.set("unsubscribed"));
  navigatorIs("Mozilla/5.0 (X11; Linux x86_64)", 0);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Benachrichtigungen", () => {
  it("is neither shown nor started while nothing is sent", () => {
    const w = mount(AppSettings);
    expect(w.text()).not.toContain("Benachrichtigungen");
    expect(push.loadPushState).not.toHaveBeenCalled();
    w.unmount();
  });

  it("asks and subscribes in one step, then offers the hour", async () => {
    const w = await render();
    expect(w.text()).toContain("Beim ersten Mal fragt dich dein Browser");
    expect(w.find("select").exists()).toBe(false);
    await flip(w, "word", true);
    expect(push.subscribePush).toHaveBeenCalledOnce();
    expect(box(w, "word").element.checked).toBe(true);
    expect(box(w, "magazine").element.checked).toBe(false);
    expect(w.text()).not.toContain("Beim ersten Mal");
    await w.get("select").setValue("18");
    expect($notificationHour.get()).toBe(18);
  });

  it("is busy and locked while it runs", async () => {
    let done!: () => void;
    push.subscribePush.mockReturnValue(new Promise<void>((resolve) => (done = resolve)));
    const w = await render();
    await flip(w, "word", true);
    expect(box(w, "word").attributes("aria-busy")).toBe("true");
    expect(box(w, "word").element.disabled).toBe(true);
    done();
    await flushPromises();
    expect(box(w, "word").element.disabled).toBe(false);
    // Nothing came of it: the switch jumps back.
    expect(box(w, "word").element.checked).toBe(false);
  });

  it("ends the subscription with the last kind only", async () => {
    $notificationPermission.set("granted");
    $push.set("subscribed");
    $notificationKinds.set(["word", "magazine"]);
    const w = await render();
    await flip(w, "word", false);
    expect(push.unsubscribePush).not.toHaveBeenCalled();
    await flip(w, "magazine", false);
    expect(push.unsubscribePush).toHaveBeenCalledOnce();
    expect(box(w, "magazine").element.checked).toBe(false);
  });

  it("shows only the hint after a refusal, with the toast", async () => {
    answer = "denied";
    const w = await render();
    await flip(w, "word", true);
    expect(push.subscribePush).not.toHaveBeenCalled();
    expect(createToastNotify).toHaveBeenCalled();
    expect(w.text()).toContain("Dein Browser blockiert Benachrichtigungen");
    expect(w.text()).toContain("einschalten: Wort des Tages und Neues im Magazin.");
    expect(w.find("input").exists()).toBe(false);
  });

  it.each([
    ["iPhone", "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)", 5],
    ["iPad as a Mac", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5],
  ])("needs the app on %s", async (_, agent, points) => {
    navigatorIs(agent, points);
    push.isPushSupported.mockReturnValue(false);
    const w = await render(["word"]);
    expect(w.text()).toContain("Dafür brauchst du die App");
    expect(w.text()).toContain("einschalten: Wort des Tages.");
    expect(w.find("input").exists()).toBe(false);
  });

  it("says when the browser cannot do it, also on a real Mac", async () => {
    navigatorIs("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 0);
    push.isPushSupported.mockReturnValue(false);
    const w = await render();
    expect(w.text()).toContain("Dieser Browser kann das nicht.");
    expect(w.find("input").exists()).toBe(false);
    expect(push.loadPushState).not.toHaveBeenCalled();
  });
});
