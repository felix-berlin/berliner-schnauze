<template>
  <div class="c-app-settings">
    <AppSettingsTheme />
    <AppSettingsNotifications v-if="ENABLED_KINDS.length" />
    <AppSettingsApp />
    <AppSettingsTracking />
    <AppSettingsRemembered />
  </div>
</template>

<script setup lang="ts">
import AppSettingsApp from "@components/AppSettingsApp.vue";
import AppSettingsRemembered from "@components/AppSettingsRemembered.vue";
import AppSettingsTheme from "@components/AppSettingsTheme.vue";
import AppSettingsTracking from "@components/AppSettingsTracking.vue";
import { ENABLED_KINDS } from "@lib/notificationKinds.ts";
import { defineAsyncComponent } from "vue";

// Loaded only once a kind is enabled.
const AppSettingsNotifications = defineAsyncComponent(
  () => import("@components/AppSettingsNotifications.vue"),
);
</script>

<style lang="scss">
@use "@styles/components/app-settings";
</style>
