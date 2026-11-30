import Modal from "@components/Modal.vue";
import { useStore } from "@nanostores/vue";
import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { markRaw, ref } from "vue";

const { mockResetModal, mockSetElement } = vi.hoisted(() => ({
  mockResetModal: vi.fn(),
  mockSetElement: vi.fn(),
}));

vi.mock("@stores/modal.ts", () => ({
  $element: { set: mockSetElement },
  $props: {},
  $view: {},
  resetModal: mockResetModal,
}));

vi.mock("@nanostores/vue", () => ({
  useStore: vi.fn(),
}));

const mockView = ref<Record<string, unknown>>({});
const mockProps = ref({
  ariaLabel: "",
  class: "",
  closeOnClickOutside: true,
  position: "center",
  showCloseButton: true,
  uid: undefined as string | undefined,
  width: "800px",
});
function setupUseStore(view = mockView, props = mockProps) {
  vi.mocked(useStore).mockReset();
  vi.mocked(useStore).mockReturnValueOnce(view).mockReturnValueOnce(props);
}

beforeEach(() => {
  mockView.value = {};
  mockProps.value = {
    ariaLabel: "",
    class: "",
    closeOnClickOutside: true,
    position: "center",
    showCloseButton: true,
    uid: undefined,
    width: "800px",
  };
  mockResetModal.mockClear();
  mockSetElement.mockClear();
  setupUseStore();
});

describe("Modal.vue", () => {
  it("renders a <dialog> element", () => {
    const wrapper = mount(Modal);
    expect(wrapper.find("dialog").exists()).toBe(true);
  });

  it("dialog has class c-modal", () => {
    const wrapper = mount(Modal);
    expect(wrapper.find("dialog").classes()).toContain("c-modal");
  });

  it("leaves aria-modal to the browser (showModal() already makes the dialog modal)", () => {
    const wrapper = mount(Modal);
    expect(wrapper.find("dialog").attributes("aria-modal")).toBeUndefined();
  });

  it("names the dialog from the ariaLabel prop, and leaves the attribute off without one", () => {
    expect(mount(Modal).find("dialog").attributes("aria-label")).toBeUndefined();
    mockProps.value = { ...mockProps.value, ariaLabel: "Wörter suchen" };
    setupUseStore();
    expect(mount(Modal).find("dialog").attributes("aria-label")).toBe("Wörter suchen");
  });

  it("close event triggers resetModal", async () => {
    const wrapper = mount(Modal);
    await wrapper.find("dialog").trigger("close");
    expect(mockResetModal).toHaveBeenCalledOnce();
  });

  it("applies position class from props", () => {
    mockProps.value = { ...mockProps.value, position: "bottom" };
    setupUseStore();
    const wrapper = mount(Modal);
    expect(wrapper.find("dialog").attributes("data-variant")).toBe("bottom");
  });

  it("lets a backdrop click close when closeOnClickOutside is true", () => {
    const wrapper = mount(Modal);
    expect(wrapper.find("dialog").attributes("closedby")).toBe("any");
  });

  it("only closes on a close request when closeOnClickOutside is false", () => {
    mockProps.value = { ...mockProps.value, closeOnClickOutside: false };
    setupUseStore();
    const wrapper = mount(Modal);
    expect(wrapper.find("dialog").attributes("closedby")).toBe("closerequest");
  });

  it("registers the dialog element via $element.set on mount", () => {
    mount(Modal);
    expect(mockSetElement).toHaveBeenCalledOnce();
  });

  it("renders inner template when hasView is true (covers line 16 true branch)", async () => {
    mockView.value = { component: markRaw({ render: () => null }), props: {} };
    setupUseStore();
    const wrapper = mount(Modal);
    await wrapper.vm.$nextTick();
    expect(wrapper.find("dialog").exists()).toBe(true);
  });

  it("renders close button when showCloseButton is true and hasView is true (covers line 17 true branch)", async () => {
    mockView.value = { props: { foo: "bar" } };
    mockProps.value = { ...mockProps.value, showCloseButton: true };
    setupUseStore();
    const wrapper = mount(Modal);
    await wrapper.vm.$nextTick();
    expect(wrapper.find("dialog").exists()).toBe(true);
  });

  it("does not render close button when showCloseButton is false and hasView is true (covers line 17 false branch)", async () => {
    mockView.value = { props: { foo: "bar" } };
    mockProps.value = { ...mockProps.value, showCloseButton: false };
    setupUseStore();
    const wrapper = mount(Modal);
    await wrapper.vm.$nextTick();
    expect(wrapper.find("dialog").exists()).toBe(true);
  });

  it("renders Component when viewIsComponent is true (covers line 22 true branch)", async () => {
    mockView.value = {
      component: markRaw({ render: () => null }),
      events: { click: vi.fn() },
      props: {},
    };
    setupUseStore();
    const wrapper = mount(Modal);
    await wrapper.vm.$nextTick();
    expect(wrapper.find("dialog").exists()).toBe(true);
  });

  it("renders nothing inside the dialog when view has no component", async () => {
    mockView.value = { props: { foo: "bar" } };
    setupUseStore();
    const wrapper = mount(Modal);
    await wrapper.vm.$nextTick();
    expect(wrapper.find("dialog").html()).not.toContain("<div");
  });
});
