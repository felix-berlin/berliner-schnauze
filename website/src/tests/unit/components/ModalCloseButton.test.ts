import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";

vi.mock("@stores/modal.ts", () => ({ close: vi.fn() }));

import { close } from "@stores/modal.ts";
const mockedClose = vi.mocked(close);

describe("ModalCloseButton.vue", () => {
  it("renders button with aria-label=schließen", async () => {
    const ModalCloseButton = (await import("@components/ModalCloseButton.vue")).default;
    const wrapper = mount(ModalCloseButton);
    expect(wrapper.find("button").attributes("aria-label")).toBe("schließen");
  });

  it("click calls close() from modal store", async () => {
    mockedClose.mockClear();
    const ModalCloseButton = (await import("@components/ModalCloseButton.vue")).default;
    const wrapper = mount(ModalCloseButton);
    await wrapper.find("button").trigger("click");
    expect(mockedClose).toHaveBeenCalled();
  });
});
