<template>
  <button class="share" type="button" @click="copyLink">
    <Link aria-hidden="true" height="18" width="18" />
    Link kopieren
  </button>
</template>

<script setup lang="ts">
import { createToastNotify } from "@stores/toastNotify.ts";
import { trackEvent } from "@utils/analytics";
import { useClipboard } from "@vueuse/core";
import { SITE_URL } from "astro:env/client";
import Link from "virtual:icons/lucide/link";

// SPEC E „Aktionen“: copies the article URL and confirms with the toast „Link kopiert“ (Toasts v1).
const { title, url } = defineProps<{ title: string; url: string }>();

const { copy } = useClipboard({ legacy: true });

const copyLink = async (): Promise<void> => {
  await copy(SITE_URL + url);
  createToastNotify({ message: "Link kopiert", status: "success" });
  trackEvent("Magazin Share", "Link copied", title);
};
</script>
