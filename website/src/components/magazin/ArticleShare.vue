<template>
  <button class="share" type="button" @click="copyLink">
    <Link aria-hidden="true" height="18" width="18" />
    Link kopieren
  </button>
</template>

<script setup lang="ts">
import { createToastNotify } from "@stores/toastNotify.ts";
import { trackEvent } from "@utils/analytics";
import { SITE_URL } from "astro:env/client";
import Link from "virtual:icons/lucide/link";

// SPEC E „Aktionen“: copies the article URL and confirms with the toast „Link kopiert“ (Toasts v1).
const { title, url } = defineProps<{ title: string; url: string }>();

// writeText is Baseline widely available; a denied permission must not report success.
const copyLink = async (): Promise<void> => {
  try {
    await navigator.clipboard.writeText(SITE_URL + url);
  } catch {
    createToastNotify({ message: "Kopieren hat nich jeklappt.", status: "error" });
    return;
  }
  createToastNotify({ message: "Link kopiert", status: "success" });
  trackEvent("Magazin Share", "Link copied", title);
};
</script>
