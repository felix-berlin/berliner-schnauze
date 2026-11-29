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

const scrollToTop = () => {
  window.scrollTo({ behavior: "smooth", top: 0 });
  // A virtualized list (virtua on /wort) re-measures rows while the smooth scroll passes them; the shifted offsets
  // stop it short. Finish with an instant jump when the scroll ends anywhere but the top.
  window.addEventListener("scrollend", () => window.scrollY > 0 && window.scrollTo(0, 0), {
    once: true,
  });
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
