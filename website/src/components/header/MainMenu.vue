<template>
  <div
    ref="root"
    data-track-content
    data-content-name="Main Menu"
    data-content-piece="Navigation"
    data-content-target="#"
  >
    <DropdownPopover ref="popover" name="main-menu" :offset="0" theme="nav" @toggle="onToggle">
      <template #default="{ triggerProps }">
        <MainMenuButton v-bind="triggerProps" />
      </template>

      <template #panel>
        <nav class="c-main-menu" aria-label="Hauptmenü" @click="closeOnLink">
          <div class="inner">
            <!-- One tab stop (SPEC H): arrows, Home and End move inside. -->
            <ul class="letters" aria-label="Wort-Index, Anfangsbuchstabe" @keydown="moveLetter">
              <li v-for="(letter, index) in LETTERS" :key="letter">
                <a
                  :href="`/wort?buchstabe=${letter}`"
                  :tabindex="index === letterIndex ? 0 : -1"
                  @focus="letterIndex = index"
                  >{{ letter.toUpperCase() }}</a
                >
              </li>
            </ul>

            <div class="split">
              <ul v-if="words.length" class="words">
                <li v-for="item in words" :key="item.link">
                  <a
                    :href="item.link"
                    :rel="item.rel"
                    :aria-current="currentState(path, item.link)"
                  >
                    <!-- "Neu" stays on the line of the last word (SPEC J). -->
                    <span class="word">
                      <span class="title">
                        {{ item.head }}
                        <span class="keep"
                          >{{ item.tail
                          }}<span v-if="NEW_PATHS.has(item.link)" class="tag">Neu</span></span
                        >
                      </span>
                    </span>
                    <span class="desc">{{ item.description }}</span>
                  </a>
                </li>
              </ul>

              <div class="side">
                <a
                  v-if="suggest"
                  class="suggest"
                  :href="suggest.link"
                  :rel="suggest.rel"
                  :aria-current="currentState(path, suggest.link)"
                >
                  <PlusIcon aria-hidden="true" />
                  {{ suggest.title }}
                </a>

                <div class="more">
                  <ul v-if="links.length" class="links">
                    <li v-for="item in links" :key="item.link">
                      <a
                        :href="item.link"
                        :rel="item.rel"
                        :aria-current="currentState(path, item.link)"
                        ><span>{{ item.title }}</span></a
                      >
                    </li>
                  </ul>

                  <InstallApp v-if="canInstall && !isPwaInstalled" plain class="app">
                    <span>App installieren</span>
                    <DownloadIcon aria-hidden="true" />
                  </InstallApp>
                </div>

                <div class="modes"><ColorModePicker source="Main Menu" /></div>
              </div>
            </div>
          </div>
        </nav>
      </template>
    </DropdownPopover>
  </div>
</template>

<script setup lang="ts">
import type { MenuItem } from "@services/payload/site.ts";

import ColorModePicker from "@components/ColorModePicker.vue";
import DropdownPopover from "@components/DropdownPopover.vue";
import MainMenuButton from "@components/MainMenuButton.vue";
import { useContentTracking } from "@composables/useContentTracking";
import { currentState } from "@lib/headerNav.ts";
import { useStore } from "@nanostores/vue";
import { $isPwaInstalled, $showInstallButton } from "@stores/installApp.ts";
import { isEditableTarget } from "@utils/helpers.ts";
import { defaultDocument, useEventListener } from "@vueuse/core";
import { computed, defineAsyncComponent, ref, useTemplateRef } from "vue";

interface MainMenuProps {
  menuItems?: MenuItem[];
}

const { menuItems = [] } = defineProps<MainMenuProps>();

const root = ref<HTMLElement | null>(null);
useContentTracking(root);

const LETTERS = [..."abcdefghijklmnopqrstuvwxyz"];
// ponytail: the "Main Menu" global only carries label/path/description, so the "Neu" tag and the
// suggest button are keyed by path. Move to menu fields in Payload once editors need to change them.
const NEW_PATHS = new Set(["/anki"]);
const SUGGEST_PATH = "/wort-vorschlagen";

// Only rendered inside the lazily mounted panel; the footer's InstallApp already
// catches the early beforeinstallprompt event on every page.
const InstallApp = defineAsyncComponent(() => import("@components/InstallApp.vue"));
const DownloadIcon = defineAsyncComponent(() => import("virtual:icons/lucide/download"));
const PlusIcon = defineAsyncComponent(() => import("virtual:icons/lucide/plus"));

// SPEC E: with a description an entry is a headword, without one a text link.
const suggest = computed(() => menuItems.find((item) => item.link === SUGGEST_PATH));
const rest = computed(() => menuItems.filter((item) => item.link !== SUGGEST_PATH));
const links = computed(() => rest.value.filter((item) => !item.description));
const words = computed(() =>
  rest.value
    .filter((item) => item.description)
    .map((item) => {
      const parts = item.title.trim().split(" ");
      const tail = parts.pop();
      return Object.assign({}, item, { head: parts.join(" "), tail });
    }),
);

const isPwaInstalled = useStore($isPwaInstalled);
const canInstall = useStore($showInstallButton);

const popover = useTemplateRef<InstanceType<typeof DropdownPopover>>("popover");
// The panel only exists after an open, so the current page is read then, not on load.
const path = ref("");
let isOpen = false;
function onToggle(open: boolean) {
  isOpen = open;
  if (open) path.value = location.pathname;
}
// Back and forward navigate without a click in the menu: it would stay over the new page.
useEventListener(defaultDocument, "astro:before-swap", () => popover.value?.hide());
useEventListener(defaultDocument, "astro:page-load", () => {
  path.value = location.pathname;
});

// Also for a link to the page you are on (a letter on /wort).
function closeOnLink(event: MouseEvent) {
  if ((event.target as Element).closest("a[href]")) popover.value?.close();
}

// "/" and Ctrl/⌘+K belong to the search (header dialog or the page's own field): get out of the way.
useEventListener(
  "keydown",
  (event: KeyboardEvent) => {
    const ctrlK = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
    if (!isOpen || (!ctrlK && (event.key !== "/" || isEditableTarget(event.target)))) return;
    const at = document.activeElement;
    // The page's own field may already have taken the focus: then do not pull it back.
    if (at === document.body || root.value?.contains(at)) popover.value?.close();
    else popover.value?.hide();
  },
  { capture: true },
);

const letterIndex = ref(0);
function moveLetter(event: KeyboardEvent) {
  const last = LETTERS.length - 1;
  const next = {
    ArrowLeft: letterIndex.value === 0 ? last : letterIndex.value - 1,
    ArrowRight: letterIndex.value === last ? 0 : letterIndex.value + 1,
    End: last,
    Home: 0,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  const link = (event.currentTarget as HTMLElement).querySelectorAll("a")[next];
  link?.focus();
  link?.scrollIntoView?.({ block: "nearest", inline: "center" });
}
</script>

<style lang="scss">
@use "@styles/components/main-menu";
</style>
