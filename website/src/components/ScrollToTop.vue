<template>
  <Transition name="fade">
    <button
      v-show="isScrolled"
      v-tooltip="{
        content: tooltip,
        disabled: (tooltip?.length ? false : true) || hideTooltip,
        offset: 12,
      }"
      type="button"
      class="o-scroll-to-top c-button"
      data-variant="center-icon"
      :data-state="isFooterVisible ? 'near-end' : undefined"
      :aria-label="buttonAriaLabel"
      @click="scrollToTop"
    >
      <ChevronUp :width="24" :height="24" class="c-to-top__icon u-ignore-click" />
    </button>
  </Transition>
</template>

<script setup lang="ts">
import { trackEvent } from "@utils/analytics";
import { useIntersectionObserver } from "@vueuse/core";
import ChevronUp from "virtual:icons/lucide/chevron-up";
import { onMounted, ref } from "vue";

interface ScrollToTopProps {
  buttonAriaLabel?: string;
  hideTooltip?: boolean;
  showAtPosition?: number;
  tooltip?: string;
}

const {
  buttonAriaLabel = "nach oben scrollen",
  hideTooltip = false,
  showAtPosition = 500,
  tooltip = "",
} = defineProps<ScrollToTopProps>();

const isScrolled = ref(false);
const isFooterVisible = ref(false);

// A smooth scroll over a long virtualised list (search page) is cut short by virtua re-measuring rows on the way
// (stuck ~8000px up from the end of a 500k px list); over that distance a smooth scroll is a blur anyway.
const SMOOTH_MAX_VIEWPORTS = 5;

// "auto" follows the CSS scroll-behavior: smooth only where motion is welcome (base/_body.scss).
const scrollToTop = () => {
  const far = window.scrollY > window.innerHeight * SMOOTH_MAX_VIEWPORTS;
  window.scrollTo({ behavior: far ? "instant" : "auto", top: 0 });
  trackEvent("Scroll to Top", "Clicked", "Scroll to Top Button");
};

const docStart = ref<HTMLElement | null>(null);
const footerGround = ref<HTMLElement | null>(null);

onMounted(() => {
  docStart.value = document.querySelector<HTMLElement>("#docStart");
  footerGround.value = document.querySelector<HTMLElement>(".js-footer-ground");
});

useIntersectionObserver(
  docStart,
  (entries) => {
    isScrolled.value = !entries.at(-1)?.isIntersecting;
  },
  { rootMargin: `${showAtPosition}px 0px 0px 0px` },
);

// Only styled away below the md breakpoint, where the button would sit on top of the footer.
useIntersectionObserver(footerGround, (entries) => {
  isFooterVisible.value = entries.at(-1)?.isIntersecting ?? false;
});
</script>

<style lang="scss">
@use "@styles/objects/scroll-to-top";
</style>
