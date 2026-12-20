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
    createToastNotify({
      status: "error",
      text: "Der Link konnte nicht kopiert werden. Kopier ihn aus der Adresszeile.",
      title: "Kopieren jeht nich",
    });
    return;
  }
  createToastNotify({ status: "success", title: "Link kopiert" });
  trackEvent("Magazin Share", "Link copied", title);
};
</script>
