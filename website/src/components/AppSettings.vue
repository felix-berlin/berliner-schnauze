<template>
  <div class="c-app-settings">
    <AppSettingsTheme />
    <AppSettingsNotifications />
    <AppSettingsApp />
    <AppSettingsTracking />
    <AppSettingsRemembered />
  </div>
</template>

<script setup lang="ts">
import AppSettingsApp from "@components/AppSettingsApp.vue";
import AppSettingsNotifications from "@components/AppSettingsNotifications.vue";
import AppSettingsRemembered from "@components/AppSettingsRemembered.vue";
import AppSettingsTheme from "@components/AppSettingsTheme.vue";
import AppSettingsTracking from "@components/AppSettingsTracking.vue";
</script>

<style lang="scss">
@use "@styles/components/app-settings";
</style>
