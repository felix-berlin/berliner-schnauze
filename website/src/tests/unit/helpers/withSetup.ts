import { mount } from "@vue/test-utils";
import { defineComponent, type VNodeChild } from "vue";

/** Runs a composable in the setup of a mounted host component, so lifecycle hooks and provide/inject work. */
export const withSetup = <T>(use: () => T, render: () => VNodeChild = () => null) => {
  let api!: T;
  const wrapper = mount(
    defineComponent({
      setup() {
        api = use();
        return render;
      },
    }),
  );
  return { api, wrapper };
};
