<template>
  <dialog
    :id="props.uid"
    ref="currentModal"
    class="c-modal"
    :class="props.class"
    :data-variant="props.position"
    :style="props.width ? `--modal-width: ${props.width}` : undefined"
    :aria-label="props.labelledBy ? undefined : props.ariaLabel || undefined"
    :aria-labelledby="props.labelledBy || undefined"
    :aria-describedby="props.describedBy || undefined"
    :closedby="props.closeOnClickOutside ? 'any' : 'closerequest'"
    @close="resetModal"
  >
    <template v-if="view.component">
      <div v-if="props.showCloseButton" class="close">
        <ModalCloseButton />
      </div>

      <Component :is="view.component" v-bind="view.props" v-on="view.events || {}" />
    </template>
  </dialog>
</template>

<script setup lang="ts">
import { useStore } from "@nanostores/vue";
import { $element, $props, $view, resetModal } from "@stores/modal.ts";
import { defineAsyncComponent, onMounted, useTemplateRef } from "vue";

const ModalCloseButton = defineAsyncComponent(() => import("@/components/ModalCloseButton.vue"));

const view = useStore($view);
const props = useStore($props);

const currentModal = useTemplateRef("currentModal");

onMounted(() => {
  $element.set(currentModal.value);
});
</script>

<style lang="scss">
@use "@styles/components/modal";
</style>
