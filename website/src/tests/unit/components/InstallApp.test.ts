import InstallApp from "@components/InstallApp.vue";
import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";

import { createStoreMockImpl } from "../helpers/stores";

const installPromptRef = ref<unknown>(null);
const showInstallButtonRef = ref(false);
const isPwaInstalledRef = ref(false);

vi.mock("@stores/installApp.ts", () => ({
  $installPrompt: "installPrompt",
  $isPwaInstalled: "isPwaInstalled",
  $showInstallButton: "showInstallButton",
  triggerPwaInstall: vi.fn(),
}));

vi.mock("@nanostores/vue", () => ({
  useStore: vi.fn(),
}));

import { useStore } from "@nanostores/vue";
import * as installAppStore from "@stores/installApp.ts";
const mockedUseStore = vi.mocked(useStore);
const mockedTriggerPwaInstall = vi.mocked(installAppStore.triggerPwaInstall);

describe("InstallApp.vue", () => {
  beforeEach(() => {
    mockedTriggerPwaInstall.mockReset();
    installPromptRef.value = null;
    showInstallButtonRef.value = false;
    isPwaInstalledRef.value = false;

    mockedUseStore.mockImplementation(
      createStoreMockImpl([
        ["installPrompt", installPromptRef],
        ["showInstallButton", showInstallButtonRef],
        ["isPwaInstalled", isPwaInstalledRef],
      ]),
    );
  });

  it.each([
    [true, false],
    [false, true],
  ])("installed %s -> visible %s", (installed, visible) => {
    isPwaInstalledRef.value = installed;
    const wrapper = mount(InstallApp, { attachTo: document.body });
    expect(wrapper.find("button").isVisible()).toBe(visible);
  });

  it("renders its slot", () => {
    const wrapper = mount(InstallApp, { slots: { default: "<span>Install Now</span>" } });
    expect(wrapper.html()).toContain("Install Now");
  });

  it("root element is the button itself", () => {
    const wrapper = mount(InstallApp, {});
    expect(wrapper.element.tagName).toBe("BUTTON");
  });

  it("passes a caller-provided class and data-variant through to its root", () => {
    const wrapper = mount(InstallApp, { attrs: { class: "c-x", "data-variant": "center-icon" } });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(["c-install-button", "c-button", "c-x"]),
    );
    expect(wrapper.attributes("data-variant")).toBe("center-icon");
  });

  it("button is disabled when showButton is false", () => {
    showInstallButtonRef.value = false;
    const wrapper = mount(InstallApp, {});
    expect(wrapper.find("button").attributes("disabled")).toBeDefined();
  });

  it("button is not disabled when showButton is true", () => {
    showInstallButtonRef.value = true;
    const wrapper = mount(InstallApp, {});
    expect(wrapper.find("button").attributes("disabled")).toBeUndefined();
  });

  it("calls triggerPwaInstall when button is clicked", async () => {
    showInstallButtonRef.value = true;
    const wrapper = mount(InstallApp, {});
    await wrapper.find("button").trigger("click");
    expect(mockedTriggerPwaInstall).toHaveBeenCalledOnce();
  });
});
